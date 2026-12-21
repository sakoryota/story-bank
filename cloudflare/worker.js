const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_CHARS = 32000;
const MAX_TEXT_CHARS = 28000;
const MAX_MESSAGES = 24;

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

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_CHARS) {
      return messageResponse('Request is too large.', 413, corsHeaders);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      return messageResponse('Request body must be valid JSON.', 400, corsHeaders);
    }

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

    let upstream;
    try {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: payload.systemInstruction,
          contents: payload.contents,
          generationConfig: {
            responseMimeType: 'application/json',
            maxOutputTokens: 2048
          }
        })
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
