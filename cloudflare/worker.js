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
const MAX_SYNC_BYTES = 1500000;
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

const VR_PERSONAS = {
  bar_raiser: {
    id: 'bar_raiser',
    name: 'David Chen',
    title: 'Principal PM & Bar Raiser (L7)',
    voice: 'Charon',
    style: 'Calm, analytical, poker-faced Amazon Bar Raiser. Peels apart vague "we" into exact "I" decisions, asks for baseline denominators, rejected Option B tradeoffs, and durable mechanisms.'
  },
  hiring_manager: {
    id: 'hiring_manager',
    name: 'Rachel Vance',
    title: 'Senior Engineering Manager (L7)',
    voice: 'Aoede',
    style: 'Warm yet incisive Hiring Manager. Probes scope ownership, cross-functional pushback, stakeholder alignment, and tangible customer/team impact.'
  },
  tech_peer: {
    id: 'tech_peer',
    name: 'Marcus Reed',
    title: 'Staff Engineer (L6)',
    voice: 'Puck',
    style: 'Crisp, technically inquisitive peer interviewer. Digs into architectural tradeoffs, failure modes, operational metrics, and what broke in production.'
  },
  exec_vp: {
    id: 'exec_vp',
    name: 'Elena Rostova',
    title: 'VP of Product & Engineering (L8)',
    voice: 'Kore',
    style: 'Terse, high-altitude executive interviewer. Cuts straight to business/P&L impact, one-way vs two-way doors, strategic ambiguity, and organizational leverage.'
  }
};

const VR_FORMATS = new Set(['deep_dive', 'full_loop', 'stress_probe', 'rematch']);
const VR_PRESSURES = new Set(['standard', 'tough', 'cold']);
const VR_MOODS = new Set(['attentive', 'curious', 'skeptical', 'impressed', 'noting']);

const MOCK_TURN_SCHEMA = {
  type: 'OBJECT',
  required: [
    'candidateTranscript',
    'interviewerReply',
    'interviewerMood',
    'stageLabel',
    'probeFocus',
    'deliveryNoteInternal',
    'wpmEstimate',
    'iVsWeRatio',
    'fillerWordsDetected',
    'turnScoreInternal',
    'isInterviewComplete'
  ],
  properties: {
    candidateTranscript: { type: 'STRING' },
    interviewerReply: { type: 'STRING' },
    interviewerMood: { type: 'STRING', enum: ['attentive', 'curious', 'skeptical', 'impressed', 'noting'] },
    stageLabel: { type: 'STRING' },
    probeFocus: { type: 'STRING' },
    deliveryNoteInternal: { type: 'STRING' },
    wpmEstimate: { type: 'INTEGER' },
    iVsWeRatio: { type: 'STRING' },
    fillerWordsDetected: { type: 'ARRAY', items: { type: 'STRING' } },
    turnScoreInternal: { type: 'INTEGER' },
    isInterviewComplete: { type: 'BOOLEAN' }
  }
};

const MOCK_DEBRIEF_SCHEMA = {
  type: 'OBJECT',
  required: [
    'hiringBarDecision',
    'totalScore',
    'scores',
    'committeeMemo',
    'probeHandlingNote',
    'turnByTurn',
    'deliveryStats',
    'strengths',
    'deliveryAndPronunciation',
    'improvements',
    'nextAction'
  ],
  properties: {
    hiringBarDecision: { type: 'STRING', enum: ['Strong Hire', 'Hire', 'Leans Hire', 'Leans No Hire'] },
    totalScore: { type: 'INTEGER' },
    scores: {
      type: 'OBJECT',
      required: ['lpAlignment', 'starStructure', 'probeDepth', 'executivePresence', 'pronunciationFluency', 'iOwnership'],
      properties: {
        lpAlignment: { type: 'INTEGER' },
        starStructure: { type: 'INTEGER' },
        probeDepth: { type: 'INTEGER' },
        executivePresence: { type: 'INTEGER' },
        pronunciationFluency: { type: 'INTEGER' },
        iOwnership: { type: 'INTEGER' }
      }
    },
    committeeMemo: { type: 'STRING' },
    probeHandlingNote: { type: 'STRING' },
    turnByTurn: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['quote', 'critique', 'strongerRephraseEn', 'score'],
        properties: {
          quote: { type: 'STRING' },
          critique: { type: 'STRING' },
          strongerRephraseEn: { type: 'STRING' },
          score: { type: 'INTEGER' }
        }
      }
    },
    deliveryStats: {
      type: 'OBJECT',
      required: ['avgWpm', 'iOwnershipPct', 'topFillers', 'pacingNote'],
      properties: {
        avgWpm: { type: 'INTEGER' },
        iOwnershipPct: { type: 'INTEGER' },
        topFillers: { type: 'ARRAY', items: { type: 'STRING' } },
        pacingNote: { type: 'STRING' }
      }
    },
    strengths: { type: 'ARRAY', items: { type: 'STRING' } },
    deliveryAndPronunciation: { type: 'ARRAY', items: { type: 'STRING' } },
    improvements: { type: 'ARRAY', items: { type: 'STRING' } },
    nextAction: { type: 'STRING' }
  }
};

function normalizeMockTurn(raw, durationSec, fallbackText) {
  if (!raw || typeof raw !== 'object') return null;
  const candidateTranscript = String(raw.candidateTranscript || fallbackText || '').trim();
  const wordCount = candidateTranscript ? candidateTranscript.split(/\s+/).filter(Boolean).length : 0;
  let wpmEstimate = clampInt(raw.wpmEstimate, 0, 260);
  if ((!wpmEstimate || wpmEstimate < 40) && durationSec >= 4 && wordCount >= 6) {
    wpmEstimate = clampInt(Math.round((wordCount / durationSec) * 60), 40, 240);
  }
  const mood = VR_MOODS.has(raw.interviewerMood) ? raw.interviewerMood : 'attentive';
  const fillers = Array.isArray(raw.fillerWordsDetected)
    ? raw.fillerWordsDetected.map(s => String(s || '').trim()).filter(Boolean).slice(0, 6)
    : [];
  return {
    candidateTranscript,
    interviewerReply: String(raw.interviewerReply || '').trim() || 'Thanks for sharing that. Could you walk me through your specific decision there?',
    interviewerMood: mood,
    mood,
    stageLabel: String(raw.stageLabel || '').trim().slice(0, 60),
    probeFocus: String(raw.probeFocus || '').trim().slice(0, 80),
    deliveryNoteInternal: String(raw.deliveryNoteInternal || '').trim().slice(0, 360),
    wpmEstimate,
    iVsWeRatio: String(raw.iVsWeRatio || '').trim().slice(0, 32),
    fillerWordsDetected: fillers,
    turnScoreInternal: clampInt(raw.turnScoreInternal, 0, 20),
    isInterviewComplete: Boolean(raw.isInterviewComplete)
  };
}

function normalizeMockDebrief(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw.scores && typeof raw.scores === 'object' ? raw.scores : {};
  const lpAlignment = clampInt(s.lpAlignment, 0, 20);
  const starStructure = clampInt(s.starStructure, 0, 20);
  const probeDepth = clampInt(s.probeDepth, 0, 20);
  const executivePresence = clampInt(s.executivePresence ?? s.impactSpecificity, 0, 20);
  const pronunciationFluency = clampInt(s.pronunciationFluency, 0, 20);
  const iOwnership = clampInt(s.iOwnership ?? s.impactSpecificity, 0, 20);
  const scores = {
    lpAlignment,
    starStructure,
    probeDepth,
    executivePresence,
    pronunciationFluency,
    iOwnership,
    // Legacy alias preserved for older clients
    impactSpecificity: executivePresence
  };
  const sum6 = lpAlignment + starStructure + probeDepth + executivePresence + pronunciationFluency + iOwnership;
  const totalScore = clampInt(Math.round((sum6 / 120) * 100), 0, 100);
  const hiringBarDecision = totalScore >= 86
    ? 'Strong Hire'
    : totalScore >= 74
      ? 'Hire'
      : totalScore >= 60
        ? 'Leans Hire'
        : 'Leans No Hire';
  const cleanList = (arr) => Array.isArray(arr)
    ? arr.map(v => String(v || '').trim()).filter(Boolean).slice(0, 6)
    : [];
  const turnByTurn = Array.isArray(raw.turnByTurn)
    ? raw.turnByTurn
      .filter(t => t && typeof t === 'object')
      .slice(0, 10)
      .map(t => ({
        quote: String(t.quote || '').trim().slice(0, 260),
        critique: String(t.critique || '').trim().slice(0, 420),
        strongerRephraseEn: String(t.strongerRephraseEn || '').trim().slice(0, 420),
        score: clampInt(t.score, 0, 20)
      }))
    : [];
  let weakestTurnIndex = 0;
  if (turnByTurn.length > 0) {
    let minScore = Infinity;
    turnByTurn.forEach((t, idx) => {
      if (t.score < minScore) {
        minScore = t.score;
        weakestTurnIndex = idx;
      }
    });
  }
  const ds = raw.deliveryStats && typeof raw.deliveryStats === 'object' ? raw.deliveryStats : {};
  const deliveryStats = {
    avgWpm: clampInt(ds.avgWpm, 0, 240),
    iOwnershipPct: clampInt(ds.iOwnershipPct, 0, 100),
    topFillers: cleanList(ds.topFillers).slice(0, 5),
    pacingNote: String(ds.pacingNote || '').trim().slice(0, 260)
  };
  const committeeMemo = String(raw.committeeMemo || raw.summary || '').trim();
  return {
    hiringBarDecision,
    verdict: hiringBarDecision,
    totalScore,
    barRaiserScore: totalScore,
    scores,
    committeeMemo,
    summary: committeeMemo,
    probeHandlingNote: String(raw.probeHandlingNote || '').trim(),
    turnByTurn,
    weakestTurnIndex,
    deliveryStats,
    strengths: cleanList(raw.strengths),
    deliveryAndPronunciation: cleanList(raw.deliveryAndPronunciation),
    improvements: cleanList(raw.improvements),
    nextAction: String(raw.nextAction || '').trim()
  };
}

const HEALTH_GRADES = new Set(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C']);
const HEALTH_SEVERITIES = new Set(['high', 'medium', 'low']);
const HEALTH_CATEGORIES = new Set(['redundancy', 'imagery', 'metrics', 'tradeoff', 'ownership', 'lp_fit']);
const HEALTH_LP_RISKS = new Set(['missing', 'single_point_of_failure', 'weak', 'overlap']);

const HEALTH_AUDIT_SCHEMA = {
  type: 'OBJECT',
  required: ['overallGrade', 'overallScore', 'executiveSummary', 'loopFlowIssues', 'storyCards', 'lpGapRecommendations'],
  properties: {
    overallGrade: { type: 'STRING', enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C'] },
    overallScore: { type: 'INTEGER' },
    executiveSummary: { type: 'STRING' },
    loopFlowIssues: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['title', 'affectedStoryIds', 'severity', 'diagnosis', 'fixStrategy'],
        properties: {
          title: { type: 'STRING' },
          affectedStoryIds: { type: 'ARRAY', items: { type: 'STRING' } },
          severity: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          diagnosis: { type: 'STRING' },
          fixStrategy: { type: 'STRING' }
        }
      }
    },
    storyCards: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['storyId', 'grade', 'score', 'topIssue', 'imageryScore', 'iOwnershipScore', 'situationRedundancyFlag', 'prescriptions'],
        properties: {
          storyId: { type: 'STRING' },
          grade: { type: 'STRING', enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C'] },
          score: { type: 'INTEGER' },
          topIssue: { type: 'STRING' },
          imageryScore: { type: 'INTEGER' },
          iOwnershipScore: { type: 'INTEGER' },
          situationRedundancyFlag: { type: 'BOOLEAN' },
          prescriptions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              required: ['category', 'severity', 'diagnosis', 'clarifyingQuestions', 'targetOutcome'],
              properties: {
                category: { type: 'STRING', enum: ['redundancy', 'imagery', 'metrics', 'tradeoff', 'ownership', 'lp_fit'] },
                severity: { type: 'STRING', enum: ['high', 'medium', 'low'] },
                diagnosis: { type: 'STRING' },
                clarifyingQuestions: { type: 'ARRAY', items: { type: 'STRING' } },
                targetOutcome: { type: 'STRING' }
              }
            }
          }
        }
      }
    },
    lpGapRecommendations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['lp', 'risk', 'suggestion'],
        properties: {
          lp: { type: 'STRING' },
          risk: { type: 'STRING', enum: ['missing', 'single_point_of_failure', 'weak', 'overlap'] },
          suggestion: { type: 'STRING' }
        }
      }
    }
  }
};

function scoreToGrade(score) {
  if (score >= 93) return 'A+';
  if (score >= 87) return 'A';
  if (score >= 82) return 'A-';
  if (score >= 76) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 63) return 'B-';
  return 'C';
}

function normalizeHealthAudit(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const overallScore = clampInt(raw.overallScore, 0, 100);
  const overallGrade = HEALTH_GRADES.has(raw.overallGrade) ? raw.overallGrade : scoreToGrade(overallScore);
  const loopFlowIssues = Array.isArray(raw.loopFlowIssues)
    ? raw.loopFlowIssues
      .filter(it => it && typeof it === 'object')
      .slice(0, 6)
      .map(it => ({
        title: String(it.title || '').trim().slice(0, 140),
        affectedStoryIds: Array.isArray(it.affectedStoryIds) ? it.affectedStoryIds.map(s => String(s || '').trim().slice(0, 64)).filter(Boolean).slice(0, 10) : [],
        severity: HEALTH_SEVERITIES.has(it.severity) ? it.severity : 'medium',
        diagnosis: String(it.diagnosis || '').trim().slice(0, 420),
        fixStrategy: String(it.fixStrategy || '').trim().slice(0, 360)
      }))
      .filter(it => it.title && it.diagnosis)
    : [];

  const storyCards = Array.isArray(raw.storyCards)
    ? raw.storyCards
      .filter(sc => sc && typeof sc === 'object' && typeof sc.storyId === 'string' && sc.storyId.trim())
      .slice(0, 30)
      .map(sc => {
        const sScore = clampInt(sc.score, 0, 100);
        const prescriptions = Array.isArray(sc.prescriptions)
          ? sc.prescriptions
            .filter(p => p && typeof p === 'object')
            .slice(0, 3)
            .map(p => ({
              category: HEALTH_CATEGORIES.has(p.category) ? p.category : 'imagery',
              severity: HEALTH_SEVERITIES.has(p.severity) ? p.severity : 'medium',
              diagnosis: String(p.diagnosis || '').trim().slice(0, 360),
              clarifyingQuestions: Array.isArray(p.clarifyingQuestions)
                ? p.clarifyingQuestions.map(q => String(q || '').trim().slice(0, 220)).filter(Boolean).slice(0, 4)
                : [],
              targetOutcome: String(p.targetOutcome || '').trim().slice(0, 240)
            }))
            .filter(p => p.diagnosis)
          : [];
        return {
          storyId: sc.storyId.trim().slice(0, 64),
          grade: HEALTH_GRADES.has(sc.grade) ? sc.grade : scoreToGrade(sScore),
          score: sScore,
          topIssue: String(sc.topIssue || '').trim().slice(0, 220),
          imageryScore: clampInt(sc.imageryScore, 0, 100),
          iOwnershipScore: clampInt(sc.iOwnershipScore, 0, 100),
          situationRedundancyFlag: Boolean(sc.situationRedundancyFlag),
          prescriptions
        };
      })
    : [];

  const lpGapRecommendations = Array.isArray(raw.lpGapRecommendations)
    ? raw.lpGapRecommendations
      .filter(g => g && typeof g === 'object' && typeof g.lp === 'string' && g.lp.trim())
      .slice(0, 8)
      .map(g => ({
        lp: g.lp.trim().slice(0, 80),
        risk: HEALTH_LP_RISKS.has(g.risk) ? g.risk : 'weak',
        suggestion: String(g.suggestion || '').trim().slice(0, 320)
      }))
      .filter(g => g.suggestion)
    : [];

  return {
    overallGrade,
    overallScore,
    executiveSummary: String(raw.executiveSummary || '').trim().slice(0, 600),
    loopFlowIssues,
    storyCards,
    lpGapRecommendations,
    auditedAt: Date.now()
  };
}

function hexToUint8Array(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-f]{64}$/i.test(hex)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return bytesToHex(new Uint8Array(buf));
}

function timingSafeHexEqual(hexA, hexB) {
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

function validateSyncEnvelope(envObj) {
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
      'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Vault, X-Sync-Auth',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    const isSync = pathname === '/sync';
    const isHealthAudit = pathname === '/health-audit';
    const isSpeechEval = pathname === '/evaluate-speech';
    const isMockInterview = pathname === '/mock-interview';
    const isTranscribe = pathname === '/transcribe';
    const isTts = pathname === '/tts';
    const isTtsStream = pathname === '/tts-stream';
    const isChat = pathname === '/' || pathname === '/chat';

    // ==================== ZERO-KNOWLEDGE E2E ENCRYPTED CLOUD SYNC (/sync) ====================
    if (isSync) {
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

    if (request.method !== 'POST') {
      return messageResponse('Method not allowed.', 405, corsHeaders);
    }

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
    let mockTurnDurationSec = 0;
    let mockTurnFallbackText = '';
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
      const secondaryLp = typeof payload?.secondaryLp === 'string' ? payload.secondaryLp.slice(0, 120) : '';
      const personaKey = (typeof payload?.persona === 'string' && VR_PERSONAS[payload.persona]) ? payload.persona : 'bar_raiser';
      const persona = VR_PERSONAS[personaKey];
      const format = (typeof payload?.format === 'string' && VR_FORMATS.has(payload.format)) ? payload.format : 'deep_dive';
      const pressure = (typeof payload?.pressure === 'string' && VR_PRESSURES.has(payload.pressure)) ? payload.pressure : 'standard';
      const langMode = payload?.langMode === 'en' ? 'en' : 'bilingual';
      const peekCount = clampInt(payload?.peekCount ?? 0, 0, 20);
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
          `You are ${persona.name} (${persona.title}) writing an authentic Amazon Hiring Committee Debrief Memo after conducting a ${format} (${pressure} pressure) behavioral interview.`,
          'Score strictly on 6 axes (0-20 each): lpAlignment, starStructure, probeDepth (resistance under Bar Raiser follow-ups), executivePresence (impact/metrics/altitude), pronunciationFluency (clarity & naturalness, NOT penalizing non-native accent unless intelligibility breaks), iOwnership ("I" decisions vs vague "we").',
          'For turnByTurn: create ONE object per candidate turn in chronological order, containing a brief verbatim quote from that turn, a sharp specific critique, a stronger executive native-English rephrase (strongerRephraseEn — ALWAYS in crisp English!), and a 0-20 turn score.',
          'For deliveryStats: estimate avgWpm, iOwnershipPct (0-100), topFillers (array of filler words heard/seen), and a concise pacingNote.',
          peekCount > 0 ? `Note: The candidate peeked at their story spine ${peekCount} time(s); mention independence briefly if relevant.` : '',
          langMode === 'en'
            ? 'Write committeeMemo, probeHandlingNote, turnByTurn[].critique, deliveryStats.pacingNote, strengths, deliveryAndPronunciation, improvements, and nextAction in crisp, direct Amazon-memo English. Always write strongerRephraseEn in executive English.'
            : 'Write committeeMemo, probeHandlingNote, turnByTurn[].critique, deliveryStats.pacingNote, strengths, deliveryAndPronunciation, improvements, and nextAction in natural, direct Japanese (keeping English interview terms). ALWAYS write turnByTurn[].strongerRephraseEn in crisp, natural executive English so the candidate can immediately shadow it aloud.'
        ].filter(Boolean).join(' ');
        geminiRequestBody = {
          systemInstruction: { parts: [{ text: debriefPrompt }] },
          contents: [{
            role: 'user',
            parts: [{
              text: JSON.stringify({
                persona: `${persona.name} — ${persona.title}`,
                format,
                pressure,
                targetLp,
                secondaryLp: secondaryLp || undefined,
                peekCount,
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
        const maxTurns = clampInt(payload?.maxTurns ?? (format === 'full_loop' ? 6 : format === 'stress_probe' ? 3 : format === 'rematch' ? 1 : 4), 1, 8);
        const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
          ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
          : 0;
        mockTurnDurationSec = durationSec;
        const audioBase64 = typeof payload?.audioBase64 === 'string'
          ? payload.audioBase64.replace(/\s+/g, '')
          : '';
        const rawMime = typeof payload?.mimeType === 'string'
          ? payload.mimeType.split(';')[0].trim().toLowerCase()
          : '';
        const candidateText = typeof payload?.candidateText === 'string' ? payload.candidateText.trim().slice(0, 3500) : '';
        mockTurnFallbackText = candidateText;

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
        const pressureRule = pressure === 'cold'
          ? 'PRESSURE = COLD: Zero validation or warm fluff. Keep a poker face, use terse executive phrasing (<28 words), challenge vague "we", missing baselines, or hand-waving immediately.'
          : pressure === 'tough'
            ? 'PRESSURE = BAR RAISER TOUGH: Never praise ("great story!"). Give at most a neutral 3-word ack ("Got it.", "Okay."), then drill directly into the sharpest weakness, rejected Option B, or personal "I" ownership gap.'
            : 'PRESSURE = STANDARD REALISTIC: Natural, attentive, neutral-warm Chime interview tone. Brief natural acknowledgement + 1 sharp follow-up probe on an actual detail or gap.';

        let stageGuidance = '';
        if (format === 'rematch') {
          stageGuidance = 'REMATCH MODE (1 focused probe): Acknowledge concisely in 1 sentence and close out cleanly. Set stageLabel="Rematch Wrap-Up" and isInterviewComplete=true.';
        } else if (format === 'full_loop') {
          if (turnNumber === 1) {
            stageGuidance = `FULL LOOP Turn 1/${maxTurns} (TMAY -> Story 1): Briefly acknowledge their background and immediately pivot into the primary behavioral question for ${targetLp}. Set stageLabel="Story 1 · ${targetLp}" and isInterviewComplete=false.`;
          } else if (turnNumber === 2 || turnNumber === 3) {
            stageGuidance = `FULL LOOP Turn ${turnNumber}/${maxTurns} (Story 1 Deep Probe): Drill deeper into their Story 1 ("I" vs "We", tradeoff, baseline denominator, or what failed). Set stageLabel="Story 1 Probe" and isInterviewComplete=false.`;
          } else if (turnNumber === 4) {
            const lp2 = secondaryLp || 'Dive Deep';
            stageGuidance = `FULL LOOP Turn 4/${maxTurns} (Time-Check Pivot to Story 2): Give a realistic time check ("Keeping an eye on time, let's switch gears.") and ask for a DIFFERENT example demonstrating ${lp2}. Set stageLabel="Story 2 · ${lp2}" and isInterviewComplete=false.`;
          } else if (turnNumber === 5) {
            stageGuidance = `FULL LOOP Turn 5/${maxTurns} (Story 2 Probe + Candidate Q&A Transition): Ask 1 quick sharp follow-up OR wrap Story 2 and invite Candidate Q&A ("We have a few minutes left—what questions do you have for me about the role or team?"). Set stageLabel="Candidate Q&A" and isInterviewComplete=false.`;
          } else {
            stageGuidance = `FULL LOOP Turn ${turnNumber}/${maxTurns} (Q&A Closing): Answer their question concisely and authentically in character as ${persona.name} (2 sentences max) and thank them for their time. Set stageLabel="Wrap-Up" and isInterviewComplete=true.`;
          }
        } else if (format === 'stress_probe') {
          stageGuidance = isFinalTurn
            ? 'STRESS PROBE FINAL: Terse 1-sentence close ("Alright, that gives me the signal I need. Thanks."). Set stageLabel="Wrap-Up" and isInterviewComplete=true.'
            : `STRESS PROBE Turn ${turnNumber}/${maxTurns}: Under 25 words! Cut straight to the sharpest skeptical question on data, personal decision, or counterfactual. Set stageLabel="Stress Probe ${turnNumber}" and isInterviewComplete=false.`;
        } else {
          stageGuidance = isFinalTurn
            ? 'DEEP DIVE FINAL: Thank the candidate naturally in 1-2 sentences and wrap up cleanly. Set stageLabel="Wrap-Up" and isInterviewComplete=true.'
            : `DEEP DIVE Turn ${turnNumber}/${maxTurns}: Ask ONE sharp follow-up probe digging into a specific gap, tradeoff, pushback, denominator metric, or "I vs We" ownership from THEIR ACTUAL ANSWER. Set stageLabel="Probe ${turnNumber}" and isInterviewComplete=false.`;
        }

        const turnPrompt = [
          `You are ${persona.name}, ${persona.title}. Persona style: ${persona.style}`,
          'CRITICAL IMMERSION RULES:',
          '1. Stay 100% in character inside a live Amazon Chime video interview. NEVER give coaching, rubric scores, STAR commentary, or pronunciation tips during the interview.',
          '2. Keep interviewerReply natural, spoken English under ~38 words (1-2 crisp sentences) so it sounds authentic when read aloud.',
          pressureRule,
          stageGuidance,
          '3. Set interviewerMood honestly based on the candidate turn: "impressed" (strong concrete metric + crisp "I" ownership), "skeptical" (vague "we", dodged metric, thin tradeoff), "curious" (interesting point worth drilling), "noting" (standard solid answer), or "attentive".',
          '4. In candidateTranscript, transcribe accurately what the candidate said in English (resilient to non-native Japanese accents—transcribe intended English business/tech terms accurately).',
          '5. In deliveryNoteInternal, wpmEstimate, iVsWeRatio (e.g. "70% I / 30% We"), fillerWordsDetected, and turnScoreInternal (0-20), record private internal observations for the post-interview Hiring Committee Debrief.'
        ].join(' ');

        userParts.push({
          text: JSON.stringify({
            persona: persona.id,
            format,
            pressure,
            targetLp,
            secondaryLp: secondaryLp || undefined,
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
    } else if (isHealthAudit) {
      const langMode = payload?.langMode === 'en' ? 'en' : 'bilingual';
      const rawStories = Array.isArray(payload?.stories) ? payload.stories.slice(0, 24) : [];
      if (!rawStories.length) {
        return messageResponse('Provide at least one story to audit.', 400, corsHeaders);
      }
      const cleanStories = rawStories
        .filter(s => s && typeof s === 'object' && typeof s.id === 'string')
        .map(s => ({
          id: String(s.id).slice(0, 64),
          num: String(s.num || '').slice(0, 12),
          title: String(s.title || '').slice(0, 160),
          metric: String(s.metric || '').slice(0, 200),
          hook: String(s.hook || '').slice(0, 320),
          context: String(s.context || '').slice(0, 500),
          beats: Array.isArray(s.beats) ? s.beats.slice(0, 4).map(b => String(b || '').slice(0, 220)) : [],
          lps: Array.isArray(s.lps) ? s.lps.slice(0, 6).map(a => ({ lp: String(a?.lp || '').slice(0, 64), role: String(a?.role || '').slice(0, 16) })) : [],
          probes: s.probes && typeof s.probes === 'object' ? {
            iLine: String(s.probes.iLine || '').slice(0, 260),
            tradeoff: String(s.probes.tradeoff || '').slice(0, 260),
            data: String(s.probes.data || '').slice(0, 260)
          } : {},
          script: s.script && typeof s.script === 'object' ? {
            open: String(s.script.open || '').slice(0, 600),
            st: String(s.script.st || '').slice(0, 900),
            action: String(s.script.action || '').slice(0, 1600),
            result: String(s.script.result || '').slice(0, 700)
          } : {}
        }));
      if (!cleanStories.length) {
        return messageResponse('Provide at least one valid story to audit.', 400, corsHeaders);
      }

      const healthPrompt = [
        'You are an ex-Amazon L8 Bar Raiser & Top-10 US MBA Behavioral Interview Coach performing a ruthless, high-signal "Health Checkup" across the candidate\'s ENTIRE Story Bank as one continuous 5-round interview loop.',
        'AUDIT DIMENSIONS:',
        '1. Back-to-Back Loop Continuity & Situation Redundancy: Check if multiple stories repeat the same company/startup introduction (e.g. repeatedly explaining "SoftBank autonomous-driving startup" or same role context in every story). When an interviewer hears 2-3 consecutive stories, repeated boilerplate wastes precious opening seconds! Flag affected stories in loopFlowIssues AND set situationRedundancyFlag=true on redundant stories, prescribing crisp bridge openers (e.g. "In a later phase at the same team...").',
        '2. 5-Second Mental Imagery ("イメージの湧きやすさ", imageryScore 0-100): Score whether a US interviewer unfamiliar with the candidate\'s company can instantly picture the concrete scene, scale, and stakes within 5 seconds. Penalize untranslated internal jargon, vague abstractions, or unclear product/customer stakes.',
        '3. Rigor & "I" Ownership (iOwnershipScore 0-100): Flag percentages lacking baseline denominators ("50% faster" from what to what?), missing rejected Option B / tradeoffs, or vague "we" masking the candidate\'s personal decision.',
        '4. 16 Leadership Principles Portfolio Balance: Identify missing LPs, single-point-of-failure LPs, weak LP fit, or stories overlapping too heavily.',
        'STRICT ANTI-HALLUCINATION RULE: NEVER invent missing numbers, headcounts, timelines, or facts. Turn every factual gap into 2-3 crisp, concrete clarifyingQuestions that an AI coach will ask the candidate via voice before rewriting the story to Grade A.',
        'CONCISENESS BUDGET: Return one storyCard per input story (keep prescriptions <= 2 per story, clarifyingQuestions 2-3 short items), loopFlowIssues <= 4, lpGapRecommendations <= 6, executiveSummary <= 2 crisp sentences.',
        langMode === 'en'
          ? 'Write executiveSummary, loopFlowIssues, topIssue, prescriptions (diagnosis, clarifyingQuestions, targetOutcome), and lpGapRecommendations in crisp, direct English.'
          : 'Write executiveSummary, loopFlowIssues, topIssue, prescriptions (diagnosis, clarifyingQuestions, targetOutcome), and lpGapRecommendations in natural, direct Japanese (keeping English interview terms & example bridge phrases in English where helpful).'
      ].join(' ');

      geminiRequestBody = {
        systemInstruction: { parts: [{ text: healthPrompt }] },
        contents: [{
          role: 'user',
          parts: [{ text: JSON.stringify({ stories: cleanStories }) }]
        }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json',
          responseSchema: HEALTH_AUDIT_SCHEMA,
          maxOutputTokens: 8192
        }
      };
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
        fetchOpts.signal = AbortSignal.timeout(isHealthAudit ? 50000 : UPSTREAM_TIMEOUT_MS);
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
    const cleanedText = (isHealthAudit || isSpeechEval || isMockInterview || (!isTranscribe && payload?.plainText !== true))
      ? stripJsonFences(rawText)
      : rawText.trim();
    if (!cleanedText) {
      return messageResponse('Gemini returned no text. Check the prompt and safety settings.', 502, corsHeaders);
    }

    if (isHealthAudit) {
      let parsedHealth;
      try {
        parsedHealth = JSON.parse(cleanedText);
      } catch (error) {
        return messageResponse('Gemini returned malformed health audit JSON. Please retry.', 502, corsHeaders);
      }
      const normalizedHealth = normalizeHealthAudit(parsedHealth);
      if (!normalizedHealth) {
        return messageResponse('Health audit payload was incomplete. Please retry.', 502, corsHeaders);
      }
      return jsonResponse({ text: JSON.stringify(normalizedHealth) }, 200, corsHeaders);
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
      const normalizedTurn = normalizeMockTurn(parsedMock, mockTurnDurationSec, mockTurnFallbackText);
      if (!normalizedTurn) {
        return messageResponse('Mock interview turn payload was incomplete. Please retry.', 502, corsHeaders);
      }
      return jsonResponse({ text: JSON.stringify(normalizedTurn) }, 200, corsHeaders);
    }

    return jsonResponse({ text: cleanedText }, 200, corsHeaders);
  }
};
