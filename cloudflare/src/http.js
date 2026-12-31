// Shared HTTP, byte, timeout, and payload helpers for Cloudflare Worker routes.

import { MIN_AUDIO_BASE64_CHARS, MAX_AUDIO_BASE64_CHARS, MIME_NORMALIZE_MAP } from './config.js';

export function jsonResponse(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

// retryable: whether the page may ask again by itself. Left out when the status already says so.
export function messageResponse(message, status, corsHeaders = {}, retryable) {
  return jsonResponse({ error: retryable === undefined ? { message } : { message, retryable } }, status, corsHeaders);
}

export function hasTextParts(value) {
  return value && Array.isArray(value.parts) && value.parts.length > 0 &&
    value.parts.every(part => part && typeof part.text === 'string');
}

export function stripJsonFences(text) {
  const trimmed = String(text || '').trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

export function clampInt(val, min, max) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function base64ToUint8Array(base64) {
  const cleaned = String(base64 || '').replace(/\s+/g, '');
  const binary = atob(cleaned);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function readBoundedRequestText(request, maxBytes) {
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

export function makeAbortSignalWithTimeout(controller, timeoutMs) {
  const ms = Math.max(1000, Math.round(timeoutMs));
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' && typeof AbortSignal.any === 'function') {
    return AbortSignal.any([controller.signal, AbortSignal.timeout(ms)]);
  }
  return controller.signal;
}

export function parseValidatedAudioPayload(payload, corsHeaders, emptyMsg = 'Audio data is missing, too short, or too large.') {
  const audioBase64 = typeof payload?.audioBase64 === 'string'
    ? payload.audioBase64.replace(/\s+/g, '')
    : '';
  const rawMime = typeof payload?.mimeType === 'string'
    ? payload.mimeType.split(';')[0].trim().toLowerCase()
    : '';
  if (audioBase64.length < MIN_AUDIO_BASE64_CHARS || audioBase64.length > MAX_AUDIO_BASE64_CHARS) {
    return { error: messageResponse(emptyMsg, 400, corsHeaders) };
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(audioBase64)) {
    return { error: messageResponse('Audio data must be valid base64.', 400, corsHeaders) };
  }
  const normalizedMime = MIME_NORMALIZE_MAP[rawMime];
  if (!normalizedMime) {
    return { error: messageResponse(`Unsupported audio format: ${rawMime || 'unknown'}.`, 415, corsHeaders) };
  }
  return { audioBase64, normalizedMime };
}
