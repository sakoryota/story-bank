// Worker configuration, model lists, limits, and VR interviewer personas.

// Asked in this order. When one is overloaded ("This model is currently experiencing high demand") the next one answers instead.
export const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];
export const GEMINI_BUSY = new Set([429, 500, 503, 504]);
export const MIN_TRY_MS = 6000;

// Who can answer in the coach's chat, the strongest first. The page offers the first four by their id (AI_MODELS in js/38-ai-models.js).
// A model thinks at `plain`, or at `deep` when that is asked for. When it cannot answer, the next in the list does: never one that costs more.
export const CHAT_MODELS = [
  { id: 'carbon', name: 'Gemini Carbon', model: 'gemini-4-carbon', plain: 'medium', deep: 'high' },
  { id: 'neon', name: 'Gemini Neon', model: 'gemini-4-neon', plain: 'high', deep: 'xhigh' },
  { id: 'helium', name: 'Gemini Helium', model: 'gemini-helium', plain: 'high', deep: 'xhigh' },
  { id: 'lite', name: 'Gemini 3.5 Flash-Lite', model: 'gemini-3.5-flash-lite', plain: 'minimal', deep: 'high' },
  { id: '', name: 'Gemini 3.1 Flash-Lite', model: 'gemini-3.1-flash-lite', plain: 'minimal', deep: 'high' }
];
// Thinking counts as writing, so there is room for both.
export const CHAT_TOKENS = { plain: 32768, deep: 65536 };
// How long a model may stay silent before the next one is asked. Once it has begun it may take as long as it needs.
export const CHAT_SILENCE_MS = { first: 120000, next: 40000 };
// A sign of life while a model thinks: a browser hangs up on silence, and it is only by writing that we notice somebody has left and stop paying for the answer.
export const CHAT_BEAT_MS = 4000;

export const GEMINI_TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts'
];

export const ALLOWED_TTS_VOICES = new Set([
  'Charon',
  'Orus',
  'Puck',
  'Fenrir',
  'Kore',
  'Aoede',
  'Zephyr',
  'Umbriel'
]);

export const MAX_TTS_TEXT_CHARS = 4000;
export const MAX_BODY_BYTES = 300000;
export const MAX_SYNC_BYTES = 1500000;
export const MAX_AUDIO_BODY_BYTES = 5000000;
export const MAX_AUDIO_BASE64_CHARS = 4500000;
export const MIN_AUDIO_BASE64_CHARS = 100;
export const MAX_TEXT_CHARS = 100000;
export const MAX_MESSAGES = 40;
export const UPSTREAM_TIMEOUT_MS = 35000;
export const HEALTH_AUDIT_TIMEOUT_MS = 50000;
export const TTS_TIMEOUT_MS = 55000;

export const MIME_NORMALIZE_MAP = {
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

export const VR_PERSONAS = {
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

export const VR_FORMATS = new Set(['deep_dive', 'full_loop', 'stress_probe', 'rematch']);
export const VR_PRESSURES = new Set(['standard', 'tough', 'cold']);
export const VR_MOODS = new Set(['attentive', 'curious', 'skeptical', 'impressed', 'noting']);

export const HEALTH_GRADES = new Set(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C']);
export const HEALTH_SEVERITIES = new Set(['high', 'medium', 'low']);
export const HEALTH_CATEGORIES = new Set(['redundancy', 'imagery', 'metrics', 'tradeoff', 'ownership', 'lp_fit']);
export const HEALTH_LP_RISKS = new Set(['missing', 'single_point_of_failure', 'weak', 'overlap']);
