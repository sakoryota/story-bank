// Worker configuration, model lists, limits, and VR interviewer personas.

// Asked in this order. When one is overloaded ("This model is currently experiencing high demand") the next one answers instead.
export const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];
export const GEMINI_BUSY = new Set([429, 500, 503, 504]);
export const MIN_TRY_MS = 6000;

// Who can answer in the coach's chat and at the writing desk, the strongest first. The page offers those that have an id (AI_MODELS in js/38-ai-models.js).
// How hard a model thinks belongs to the question: `quick` when one line is mended and somebody waits for it, `plain` for the coach, `deep` when that was asked for.
// At `high` Helium thinks for one to one and a half minutes before its first word (59 and 96 s, measured), so that is for `deep` alone.
// price: dollars for a million tokens written. When the chosen model is slow or cannot answer, the others that cost no more stand in, the strongest first, but never a `light` one: its advice is not worth having. Those answer only whoever chose them.
export const CHAT_MODELS = [
  { id: 'carbon', name: 'Gemini Carbon', model: 'gemini-4-carbon', price: 20, quick: 'low', plain: 'medium', deep: 'high' },
  { id: 'neon', name: 'Gemini Neon', model: 'gemini-4-neon', price: 15, quick: 'low', plain: 'medium', deep: 'high' },
  { id: 'helium', name: 'Gemini Helium', model: 'gemini-helium', price: 7.5, quick: 'minimal', plain: 'medium', deep: 'high' },
  { id: 'hydrogen', name: 'Gemini Hydrogen', model: 'gemini-4-hydrogen', price: 7.5, quick: 'low', plain: 'medium', deep: 'high' },
  { id: 'flash', name: 'Gemini 3.8 Flash', model: 'gemini-3.8-flash', price: 7.5, quick: 'low', plain: 'medium', deep: 'high' },
  { id: 'lite', name: 'Gemini 3.5 Flash-Lite', model: 'gemini-3.5-flash-lite', price: 0, light: true, quick: 'minimal', plain: 'minimal', deep: 'high' },
  { id: '', name: 'Gemini 3.1 Flash-Lite', model: 'gemini-3.1-flash-lite', price: 0, light: true, quick: 'minimal', plain: 'minimal', deep: 'high' }
];
/** Whoever was chosen, and after them those who may stand in */
export const chatLine = chosen => [chosen, ...CHAT_MODELS.filter(m => m !== chosen && m.price <= chosen.price && (!m.light || chosen.light))];
// Thinking counts as writing, so there is room for both.
export const CHAT_TOKENS = { quick: 32768, plain: 32768, deep: 65536 };
// Nobody is hung up on for being slow. While no word has come, one more model is asked as well after every so many ms, and whoever speaks first answers. Thoughts are not words: nobody can use them.
// On the free tier the time until the first word is a lottery. Of three like questions sent to 3.8 Flash within one minute (2027-01-01) one was answered after 15 s, one after 47 s and one not within 60 s, and Helium took 5 s once and over 60 s another time, without thinking.
// (`serviceTier: 'priority'`, which promises seconds, is taken on this key and then served as standard.)
// On a good day Helium speaks within 5 s, and then nobody else is troubled.
export const CHAT_JOIN_MS = { quick: 6000, plain: 15000, deep: 60000 };
// When nobody at all has said a word by then, the page is told, and whoever waits decides whether to ask again. To hang up sooner and ask anew would be to go to the end of the queue: some first words came after 43 to 57 s.
export const CHAT_WORD_MS = { quick: 90000, plain: 90000, deep: 240000 };
// Once it has begun it may take as long as it needs, but not fall silent in the middle.
export const CHAT_STILL_MS = 30000;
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
