// Cloudflare Worker Entrypoint — CORS, Rate-Limiting, and Route Dispatch.
// Route handlers live in ./src/routes/ (sync.js, tts.js, ai.js); schemas & normalizers in ./src/schemas.js.

import { MAX_BODY_BYTES, MAX_AUDIO_BODY_BYTES } from './src/config.js';
import { messageResponse, readBoundedRequestText } from './src/http.js';
import { handleSyncRequest } from './src/routes/sync.js';
import { handleTts, handleTtsStream } from './src/routes/tts.js';
import {
  handleTranscribe,
  handleSpeechEval,
  handleMockInterview,
  handleHealthAudit,
  handleChat
} from './src/routes/ai.js';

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
      'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Vault, X-Sync-Auth',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    if (pathname === '/sync') {
      return handleSyncRequest(request, env, corsHeaders);
    }

    if (request.method !== 'POST') {
      return messageResponse('Method not allowed.', 405, corsHeaders);
    }

    const isTts = pathname === '/tts';
    const isTtsStream = pathname === '/tts-stream';
    const isTranscribe = pathname === '/transcribe';
    const isSpeechEval = pathname === '/evaluate-speech';
    const isMockInterview = pathname === '/mock-interview';
    const isHealthAudit = pathname === '/health-audit';
    const isChat = pathname === '/' || pathname === '/chat';

    if (!isHealthAudit && !isSpeechEval && !isMockInterview && !isTranscribe && !isTts && !isTtsStream && !isChat) {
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
    try {
      const limiter = (isTts || isTtsStream) && env.TTS_LIMITER ? env.TTS_LIMITER : env.AI_LIMITER;
      const rateLimit = await limiter.limit({ key: clientIp });
      if (!rateLimit.success) {
        return messageResponse('Rate limit reached. Try again in a minute.', 429, corsHeaders);
      }
    } catch (error) {
      return messageResponse('Rate limiter is unavailable.', 503, corsHeaders);
    }

    const bodyRead = await readBoundedRequestText(request, maxBytes);
    if (bodyRead.tooLarge) {
      return messageResponse('Request is too large.', 413, corsHeaders);
    }

    let payload;
    try {
      payload = JSON.parse(bodyRead.text);
    } catch (error) {
      return messageResponse('Request body must be valid JSON.', 400, corsHeaders);
    }

    if (isTtsStream) return handleTtsStream(payload, env, corsHeaders);
    if (isTts) return handleTts(payload, env, corsHeaders);
    if (isTranscribe) return handleTranscribe(payload, env, corsHeaders);
    if (isSpeechEval) return handleSpeechEval(payload, env, corsHeaders);
    if (isMockInterview) return handleMockInterview(payload, env, corsHeaders);
    if (isHealthAudit) return handleHealthAudit(payload, env, corsHeaders);
    return handleChat(payload, env, corsHeaders);
  }
};
