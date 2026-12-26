// Zero-Knowledge E2E Encrypted Cloud Sync route (/sync — GET, PUT, DELETE with CAS 409).

import { MAX_SYNC_BYTES } from '../config.js';
import {
  jsonResponse,
  messageResponse,
  clampInt,
  base64ToUint8Array,
  readBoundedRequestText
} from '../http.js';

export function hexToUint8Array(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-f]{64}$/i.test(hex)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return bytesToHex(new Uint8Array(buf));
}

export function timingSafeHexEqual(hexA, hexB) {
  const a = hexToUint8Array(hexA);
  const b = hexToUint8Array(hexB);
  if (!a || !b || a.byteLength !== b.byteLength) return false;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.timingSafeEqual === 'function') {
    try { return crypto.subtle.timingSafeEqual(a, b); } catch (e) {}
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ^ b[i]);
  return diff === 0;
}

export function validateSyncEnvelope(envObj) {
  if (!envObj || typeof envObj !== 'object' || Array.isArray(envObj)) return false;
  if (envObj.v !== 1 || envObj.alg !== 'A256GCM') return false;
  if (typeof envObj.iv !== 'string' || typeof envObj.ct !== 'string') return false;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(envObj.iv) || !/^[A-Za-z0-9+/]+={0,2}$/.test(envObj.ct)) return false;
  if (envObj.ct.length < 24 || envObj.ct.length > 1450000) return false;
  try {
    const ivBytes = base64ToUint8Array(envObj.iv);
    return ivBytes.byteLength === 12;
  } catch (e) {
    return false;
  }
}

export async function handleSyncRequest(request, env, corsHeaders) {
  const syncCorsHeaders = { ...corsHeaders, 'Cache-Control': 'no-store' };
  if (!['GET', 'PUT', 'DELETE'].includes(request.method)) {
    return messageResponse('Method not allowed.', 405, syncCorsHeaders);
  }
  if (!env.SYNC_KV) {
    return messageResponse('Cloud sync storage is not configured.', 503, syncCorsHeaders);
  }
  const syncIp = request.headers.get('CF-Connecting-IP');
  if (!syncIp) {
    return messageResponse('Client IP is unavailable for rate limiting.', 400, syncCorsHeaders);
  }
  const syncLimiter = env.SYNC_LIMITER || env.TTS_LIMITER || env.AI_LIMITER;
  if (!syncLimiter) {
    return messageResponse('Sync rate limiter is not configured.', 503, syncCorsHeaders);
  }
  try {
    const rl = await syncLimiter.limit({ key: 'sync:' + syncIp });
    if (!rl.success) return messageResponse('Sync rate limit reached. Retry shortly.', 429, syncCorsHeaders);
  } catch (e) {
    return messageResponse('Sync rate limiter is unavailable.', 503, syncCorsHeaders);
  }

  const vaultId = String(request.headers.get('X-Sync-Vault') || '').trim().toLowerCase();
  const authToken = String(request.headers.get('X-Sync-Auth') || '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(vaultId) || !/^[0-9a-f]{64}$/.test(authToken)) {
    return messageResponse('Invalid sync authentication headers.', 400, syncCorsHeaders);
  }

  // Validate PUT payload BEFORE consuming a SYNC_KV.get() read
  let putBody = null;
  let expectedRev = 0;
  let deviceId = '';
  if (request.method === 'PUT') {
    if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) {
      return messageResponse('Content-Type must be application/json.', 415, syncCorsHeaders);
    }
    const clHeader = request.headers.get('Content-Length');
    if (clHeader && Number.isFinite(Number(clHeader)) && Number(clHeader) > MAX_SYNC_BYTES) {
      return messageResponse('Sync payload is too large.', 413, syncCorsHeaders);
    }
    const readRes = await readBoundedRequestText(request, MAX_SYNC_BYTES);
    if (readRes.tooLarge) {
      return messageResponse('Sync payload is too large.', 413, syncCorsHeaders);
    }
    try {
      putBody = JSON.parse(readRes.text);
    } catch (e) {
      return messageResponse('Sync body must be valid JSON.', 400, syncCorsHeaders);
    }
    expectedRev = Number(putBody?.expectedRev);
    if (!Number.isInteger(expectedRev) || expectedRev < 0 || expectedRev > 1000000) {
      return messageResponse('Invalid expectedRev.', 400, syncCorsHeaders);
    }
    if (!validateSyncEnvelope(putBody?.envelope)) {
      return messageResponse('Invalid encrypted sync envelope.', 400, syncCorsHeaders);
    }
    deviceId = typeof putBody?.deviceId === 'string' ? putBody.deviceId.trim().slice(0, 64) : '';
  }

  const authHash = await sha256Hex(authToken);
  const kvKey = 'vault:' + vaultId;

  let existing = null;
  try {
    existing = await env.SYNC_KV.get(kvKey, 'json');
  } catch (e) {
    return messageResponse('Could not read sync storage.', 502, syncCorsHeaders);
  }

  if (request.method === 'GET') {
    if (!existing || typeof existing !== 'object') {
      return jsonResponse({ exists: false, rev: 0, updatedAt: null, envelope: null }, 200, syncCorsHeaders);
    }
    if (!timingSafeHexEqual(existing.authHash, authHash)) {
      return messageResponse('Sync authentication failed.', 401, syncCorsHeaders);
    }
    return jsonResponse({
      exists: true,
      rev: clampInt(existing.rev, 0, 1000000),
      updatedAt: existing.updatedAt || null,
      deviceId: existing.deviceId || '',
      envelope: existing.envelope || null
    }, 200, syncCorsHeaders);
  }

  if (request.method === 'DELETE') {
    if (!existing || typeof existing !== 'object') {
      return jsonResponse({ deleted: true }, 200, syncCorsHeaders);
    }
    if (!timingSafeHexEqual(existing.authHash, authHash)) {
      return messageResponse('Sync authentication failed.', 401, syncCorsHeaders);
    }
    try {
      await env.SYNC_KV.delete(kvKey);
    } catch (e) {
      return messageResponse('Could not clear sync storage.', 502, syncCorsHeaders);
    }
    return jsonResponse({ deleted: true }, 200, syncCorsHeaders);
  }

  // PUT /sync (CAS Optimistic Concurrency)
  const currentRev = (existing && typeof existing === 'object') ? clampInt(existing.rev, 0, 1000000) : 0;
  if (existing && typeof existing === 'object') {
    if (!timingSafeHexEqual(existing.authHash, authHash)) {
      return messageResponse('Sync authentication failed.', 401, syncCorsHeaders);
    }
    if (expectedRev !== currentRev) {
      return jsonResponse({
        conflict: true,
        rev: currentRev,
        updatedAt: existing.updatedAt || null,
        deviceId: existing.deviceId || '',
        envelope: existing.envelope || null
      }, 409, syncCorsHeaders);
    }
  } else if (expectedRev !== 0) {
    return jsonResponse({
      conflict: true,
      rev: 0,
      updatedAt: null,
      deviceId: '',
      envelope: null
    }, 409, syncCorsHeaders);
  }

  const nextRev = currentRev + 1;
  const nowTs = Date.now();
  const record = {
    v: 1,
    rev: nextRev,
    updatedAt: nowTs,
    deviceId,
    authHash,
    envelope: {
      v: 1,
      alg: 'A256GCM',
      iv: putBody.envelope.iv,
      ct: putBody.envelope.ct
    }
  };
  try {
    await env.SYNC_KV.put(kvKey, JSON.stringify(record));
  } catch (e) {
    return messageResponse('Could not write sync storage.', 502, syncCorsHeaders);
  }
  return jsonResponse({ rev: nextRev, updatedAt: nowTs }, 200, syncCorsHeaders);
}
