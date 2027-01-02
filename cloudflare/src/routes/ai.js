// Gemini AI routes: /chat (incl. SSE), /transcribe, /evaluate-speech, /mock-interview, /health-audit.

import {
  GEMINI_MODELS,
  GEMINI_BUSY,
  MIN_TRY_MS,
  CHAT_MODELS,
  chatLine,
  CHAT_JOIN_MS,
  CHAT_TOKENS,
  CHAT_WORD_MS,
  CHAT_STILL_MS,
  CHAT_BEAT_MS,
  MAX_TEXT_CHARS,
  MAX_MESSAGES,
  UPSTREAM_TIMEOUT_MS,
  HEALTH_AUDIT_TIMEOUT_MS,
  VR_PERSONAS,
  VR_FORMATS,
  VR_PRESSURES
} from '../config.js';
import {
  jsonResponse,
  messageResponse,
  hasTextParts,
  stripJsonFences,
  clampInt,
  makeAbortSignalWithTimeout,
  parseValidatedAudioPayload
} from '../http.js';
import {
  SPEECH_EVAL_SCHEMA,
  MOCK_TURN_SCHEMA,
  MOCK_DEBRIEF_SCHEMA,
  HEALTH_AUDIT_SCHEMA,
  normalizeEvaluation,
  normalizeMockTurn,
  normalizeMockDebrief,
  normalizeHealthAudit
} from '../schemas.js';

const postGemini = (model, action, body, env, signal) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${action}`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-goog-api-key': env.GEMINI_API_KEY
  },
  body,
  signal
});

// Ask the models in turn until one is not too busy to answer. Gives the first answer that is not about being busy; when all of them are, the first one's, which is the one the page is meant to use.
async function fetchGemini(action, geminiRequestBody, env, { controller = new AbortController(), timeoutMs }) {
  const body = JSON.stringify(geminiRequestBody);
  const until = Date.now() + timeoutMs;
  let first = null;
  for (const model of GEMINI_MODELS) {
    const left = until - Date.now();
    if (first && left < MIN_TRY_MS) break;
    let res;
    try {
      res = await postGemini(model, action, body, env, makeAbortSignalWithTimeout(controller, left));
    } catch (error) {
      if (first) break;
      throw error;
    }
    if (res.ok) return res;
    if (!GEMINI_BUSY.has(res.status)) return first || res;
    first ||= new Response(await res.text(), { status: res.status });
  }
  return first;
}

function geminiErrorResponse(message, status, corsHeaders) {
  const busy = GEMINI_BUSY.has(status);
  return messageResponse(message, status === 429 ? 429 : busy ? 503 : 502, corsHeaders, busy);
}

async function callGeminiGenerateContent(geminiRequestBody, env, corsHeaders, { stripFences = false, timeoutMs = UPSTREAM_TIMEOUT_MS } = {}) {
  let upstream;
  try {
    upstream = await fetchGemini('generateContent', geminiRequestBody, env, { timeoutMs });
  } catch (error) {
    if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      return { error: messageResponse('Gemini API timed out. Try a shorter recording or retry.', 504, corsHeaders) };
    }
    return { error: messageResponse('Could not connect to Gemini API.', 502, corsHeaders) };
  }

  let result;
  try {
    result = await upstream.json();
  } catch (error) {
    return { error: messageResponse('Gemini API returned an invalid response.', 502, corsHeaders) };
  }
  if (!result || typeof result !== 'object') {
    return { error: messageResponse('Gemini API returned an invalid response.', 502, corsHeaders) };
  }
  if (!upstream.ok) {
    const message = result.error && result.error.message
      ? result.error.message
      : `Gemini API returned HTTP ${upstream.status}.`;
    return { error: geminiErrorResponse(message, upstream.status, corsHeaders) };
  }

  const candidate = result.candidates?.[0];
  const finishReason = candidate?.finishReason;
  if (finishReason === 'MAX_TOKENS') {
    return { error: messageResponse('Gemini output was truncated (MAX_TOKENS). Please try again with a slightly shorter input.', 502, corsHeaders, false) };
  }
  if (finishReason === 'SAFETY' || finishReason === 'RECITATION') {
    return { error: messageResponse(`Gemini blocked the response (${finishReason}).`, 502, corsHeaders, false) };
  }

  const parts = candidate?.content?.parts;
  const rawText = Array.isArray(parts)
    ? parts
      .filter(part => part && !part.thought && typeof part.text === 'string')
      .map(part => part.text)
      .join('')
    : '';
  const text = stripFences ? stripJsonFences(rawText) : rawText.trim();
  if (!text) {
    return { error: messageResponse('Gemini returned no text. Check the prompt and safety settings.', 502, corsHeaders) };
  }
  return { text };
}

export async function handleTranscribe(payload, env, corsHeaders) {
  const audio = parseValidatedAudioPayload(payload, corsHeaders);
  if (audio.error) return audio.error;
  const langHint = typeof payload?.langHint === 'string' ? payload.langHint.slice(0, 24) : 'auto';
  const body = {
    systemInstruction: {
      parts: [{
        text: `Transcribe the spoken audio accurately and verbatim in whatever language is spoken (Japanese, English, or mixed Japanese/English; hint: ${langHint}). Preserve English terms like Frugality, Bar Raiser, Ownership, STAR, AWS, AppSync naturally. Output ONLY the clean transcript text with no extra commentary or quotation marks.`
      }]
    },
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { mimeType: audio.normalizedMime, data: audio.audioBase64 } },
        { text: 'Transcribe this recording.' }
      ]
    }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'text/plain',
      maxOutputTokens: 2048
    }
  };
  const res = await callGeminiGenerateContent(body, env, corsHeaders);
  if (res.error) return res.error;
  return jsonResponse({ text: res.text }, 200, corsHeaders);
}

export async function handleSpeechEval(payload, env, corsHeaders) {
  const audio = parseValidatedAudioPayload(payload, corsHeaders, 'Audio data is missing, too short, or too large (keep under ~3 minutes).');
  if (audio.error) return audio.error;

  const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
    ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
    : 0;
  const targetLp = typeof payload?.targetLp === 'string' ? payload.targetLp.slice(0, 120) : '';
  const question = typeof payload?.question === 'string' ? payload.question.slice(0, 500) : '';
  const langMode = payload?.langMode === 'en' ? 'en' : 'bilingual';
  const story = payload?.story && typeof payload.story === 'object' ? payload.story : null;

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

  const body = {
    systemInstruction: { parts: [{ text: evalSystemPrompt }] },
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { mimeType: audio.normalizedMime, data: audio.audioBase64 } },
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
  const res = await callGeminiGenerateContent(body, env, corsHeaders, { stripFences: true });
  if (res.error) return res.error;
  let parsed;
  try {
    parsed = JSON.parse(res.text);
  } catch (e) {
    return messageResponse('Gemini returned malformed evaluation JSON. Please retry.', 502, corsHeaders);
  }
  const normalized = normalizeEvaluation(parsed);
  if (!normalized) return messageResponse('Gemini evaluation payload was incomplete. Please retry.', 502, corsHeaders);
  return jsonResponse({ text: JSON.stringify(normalized) }, 200, corsHeaders);
}

export async function handleMockInterview(payload, env, corsHeaders) {
  const mockAction = payload?.action === 'debrief' ? 'debrief' : 'turn';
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

    const body = {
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
    const res = await callGeminiGenerateContent(body, env, corsHeaders, { stripFences: true });
    if (res.error) return res.error;
    let parsed;
    try { parsed = JSON.parse(res.text); } catch (e) {
      return messageResponse('Gemini returned malformed mock interview JSON. Please retry.', 502, corsHeaders);
    }
    const normalized = normalizeMockDebrief(parsed);
    if (!normalized) return messageResponse('Mock interview debrief was incomplete. Please retry.', 502, corsHeaders);
    return jsonResponse({ text: JSON.stringify(normalized) }, 200, corsHeaders);
  }

  // Turn action
  const turnNumber = clampInt(payload?.turnNumber ?? 1, 1, 10);
  const maxTurns = clampInt(payload?.maxTurns ?? (format === 'full_loop' ? 6 : format === 'stress_probe' ? 3 : format === 'rematch' ? 1 : 4), 1, 8);
  const durationSec = typeof payload?.durationSec === 'number' && Number.isFinite(payload.durationSec)
    ? Math.max(0, Math.min(600, Math.round(payload.durationSec)))
    : 0;
  const candidateText = typeof payload?.candidateText === 'string' ? payload.candidateText.trim().slice(0, 3500) : '';
  const userParts = [];

  if (typeof payload?.audioBase64 === 'string' && payload.audioBase64.trim()) {
    const audio = parseValidatedAudioPayload(payload, corsHeaders);
    if (audio.error) return audio.error;
    userParts.push({ inlineData: { mimeType: audio.normalizedMime, data: audio.audioBase64 } });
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

  const body = {
    systemInstruction: { parts: [{ text: turnPrompt }] },
    contents: [{ role: 'user', parts: userParts }],
    generationConfig: {
      temperature: 0.35,
      responseMimeType: 'application/json',
      responseSchema: MOCK_TURN_SCHEMA,
      maxOutputTokens: 2048
    }
  };
  const res = await callGeminiGenerateContent(body, env, corsHeaders, { stripFences: true });
  if (res.error) return res.error;
  let parsed;
  try { parsed = JSON.parse(res.text); } catch (e) {
    return messageResponse('Gemini returned malformed mock interview JSON. Please retry.', 502, corsHeaders);
  }
  const normalized = normalizeMockTurn(parsed, durationSec, candidateText);
  if (!normalized) return messageResponse('Mock interview turn payload was incomplete. Please retry.', 502, corsHeaders);
  return jsonResponse({ text: JSON.stringify(normalized) }, 200, corsHeaders);
}

export async function handleHealthAudit(payload, env, corsHeaders) {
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

  const body = {
    systemInstruction: { parts: [{ text: healthPrompt }] },
    contents: [{ role: 'user', parts: [{ text: JSON.stringify({ stories: cleanStories }) }] }],
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json',
      responseSchema: HEALTH_AUDIT_SCHEMA,
      maxOutputTokens: 8192
    }
  };
  const res = await callGeminiGenerateContent(body, env, corsHeaders, {
    stripFences: true,
    timeoutMs: HEALTH_AUDIT_TIMEOUT_MS
  });
  if (res.error) return res.error;
  let parsed;
  try { parsed = JSON.parse(res.text); } catch (e) {
    return messageResponse('Gemini returned malformed health audit JSON. Please retry.', 502, corsHeaders);
  }
  const normalized = normalizeHealthAudit(parsed);
  if (!normalized) return messageResponse('Health audit payload was incomplete. Please retry.', 502, corsHeaders);
  return jsonResponse({ text: JSON.stringify(normalized) }, 200, corsHeaders);
}

/** Why a model did not answer, in one word for the page. 'plan': this key may not use it */
function whyNot(status, said) {
  if (status === 429) return /limit: 0\b/.test(said) ? 'plan' : 'quota';
  if ([402, 403, 404].includes(status) || /FAILED_PRECONDITION|billing/i.test(said)) return 'plan';
  return status >= 500 ? 'busy' : 'refused';
}

/** What a promise gives, or an error when it has not come within so many ms */
function within(promise, ms) {
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error('late')), ms); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

const TOO_LATE = 'Gemini API timed out. Please retry.';

/** patience(): how many ms the next piece may take */
async function* dataLines(body, patience) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  try {
    for (;;) {
      const { value, done } = await within(reader.read(), patience());
      const lines = (rest + (done ? decoder.decode() : decoder.decode(value, { stream: true }))).split(/\r?\n/);
      rest = done ? '' : lines.pop();
      for (const line of lines) if (line.startsWith('data:')) yield line.slice(5).trim();
      if (done) return;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

/**
 * The answer while it is written. The page hears who answers, what they are thinking about, the words, and what it took; and something every few seconds, because a browser hangs up on silence.
 * The first in the list is asked at once. While no word has come the next one is asked as well, every `join` ms, or at once when somebody cannot answer. Whoever says the first word has the floor, and the others are let go.
 * most: when nobody at all has said a word after so many ms, the page is told.
 */
function streamChat(list, bodyFor, env, corsHeaders, { join, most }) {
  const stop = new AbortController();
  const encoder = new TextEncoder();
  const asked = new Set(); // everybody who is at it: { who, hang, thoughts, from }
  const tried = []; // who said nothing, why, and after how many seconds
  let out;
  let floor = null; // who has said the first word
  let shown = null; // whose thoughts the page sees
  let told = null; // what the page is told when nobody answers
  let why = ''; // what kept the one who was chosen from answering
  const write = text => { if (!stop.signal.aborted) out.enqueue(encoder.encode(text)); };
  const tell = event => write(`data: ${JSON.stringify(event)}\n\n`);
  const without = (line, reason) => tried.push(`${line.who.id || line.who.model} ${reason} ${((Date.now() - line.from) / 1000).toFixed(1)}`);

  const show = line => {
    if (shown === line) return;
    shown = line;
    tell({ model: line.who.name, by: line.who.id, why: line.who === list[0] ? '' : why || 'slow' });
    for (const thought of line.thoughts) tell({ thought });
  };
  const take = line => {
    if (floor) return;
    floor = line;
    for (const other of asked) if (other !== line) { without(other, 'slow'); other.hang.abort(); }
    show(line);
  };

  /** One of them, from the question to the last word. Gives nothing when that one had the floor, or why there was no answer */
  const work = async line => {
    const { who } = line;
    const signal = AbortSignal.any([stop.signal, line.hang.signal]);
    const cut = { said: 'Stream interrupted. Please retry.', why: 'busy', retryable: true };
    let res;
    try {
      res = await postGemini(who.model, 'streamGenerateContent?alt=sse', JSON.stringify(bodyFor(who)), env, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      return { ...cut, said: 'Could not connect to Gemini API.' };
    }
    if (!res.ok || !res.body) {
      const text = await res.text();
      const not = whyNot(res.status, text);
      let said;
      try { said = JSON.parse(text).error.message; } catch (e) { /* not in Google's words */ }
      return { said: said || `Gemini API returned HTTP ${res.status}.`, why: not, retryable: ['quota', 'busy'].includes(not) };
    }
    let end = '';
    let took = null;
    try {
      for await (const data of dataLines(res.body, () => floor === line ? CHAT_STILL_MS : most)) {
        if (floor && floor !== line) return;
        let chunk;
        try { chunk = JSON.parse(data); } catch (e) { continue; }
        if (chunk.error) {
          const broke = { ...cut, said: chunk.error.message || cut.said, retryable: GEMINI_BUSY.has(chunk.error.code) };
          if (broke.retryable && !floor) return broke;
          take(line);
          return tell({ error: broke.said, retryable: broke.retryable });
        }
        if (chunk.promptFeedback?.blockReason) {
          take(line);
          return tell({ error: `Gemini blocked the prompt (${chunk.promptFeedback.blockReason}).`, retryable: false });
        }
        const candidate = chunk.candidates?.[0];
        if (candidate?.finishReason) end = String(candidate.finishReason);
        if (chunk.usageMetadata) took = chunk.usageMetadata;
        for (const part of candidate?.content?.parts || []) {
          if (!part || typeof part.text !== 'string' || !part.text) continue;
          if (part.thought && floor !== line) {
            if (shown && shown !== line) { line.thoughts.push(part.text); continue; }
            show(line);
          }
          if (!part.thought) take(line);
          tell(part.thought ? { thought: part.text } : { delta: part.text });
        }
      }
    } catch (error) {
      if (floor === line || signal.aborted) throw error;
      return cut;
    }
    if (floor !== line && !end) return cut;
    take(line);
    if (['MAX_TOKENS', 'SAFETY', 'RECITATION'].includes(end)) tell({ finishReason: end });
    if (took) tell({ tokens: { read: took.promptTokenCount || 0, known: took.cachedContentTokenCount || 0, thought: took.thoughtsTokenCount || 0, said: took.candidatesTokenCount || 0 }, tried });
  };

  const speak = () => new Promise((done, broke) => {
    let next = 0;
    let timer;
    const rest = () => {
      clearTimeout(timer);
      clearTimeout(end);
    };
    const nobody = not => {
      rest();
      for (const line of asked) { without(line, 'slow'); line.hang.abort(); }
      tell({ error: not.said, retryable: not.retryable, tried });
      done();
    };
    const end = setTimeout(() => { if (!floor) nobody({ said: TOO_LATE, retryable: false }); }, most);
    const more = () => {
      clearTimeout(timer);
      if (floor || stop.signal.aborted || next === list.length) return;
      const line = { who: list[next++], hang: new AbortController(), thoughts: [], from: Date.now() };
      asked.add(line);
      if (next < list.length) timer = setTimeout(more, join);
      work(line).then(not => {
        asked.delete(line);
        if (floor === line) { rest(); done(); }
        if (floor || !not) return;
        without(line, not.why);
        if (shown === line) shown = null;
        if (line.who === list[0]) why = not.why;
        if (!told || (not.retryable && !told.retryable)) told = not;
        if (/api key/i.test(not.said)) next = list.length; // the same key opens every door
        if (next < list.length) more();
        else if (!asked.size) nobody(told);
      }).catch(error => {
        asked.delete(line);
        if (floor !== line && !stop.signal.aborted) return; // let go
        rest();
        broke(error);
      });
    };
    more();
  });

  const readable = new ReadableStream({
    start(controller) {
      out = controller;
      const beat = setInterval(() => write(': still here\n\n'), CHAT_BEAT_MS);
      speak()
        .catch(() => tell({ error: 'Stream interrupted. Please retry.', retryable: true }))
        .finally(() => {
          clearInterval(beat);
          write('data: [DONE]\n\n');
          if (!stop.signal.aborted) controller.close();
        });
    },
    cancel() { stop.abort(); }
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

export async function handleChat(payload, env, corsHeaders) {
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

  const sanitizedSystem = { parts: payload.systemInstruction.parts.map(p => ({ text: p.text })) };
  const sanitizedContents = payload.contents.map(m => ({
    role: m.role,
    parts: m.parts.map(p => ({ text: p.text }))
  }));
  const usePlainText = payload.plainText === true;
  const bodyWith = config => ({
    systemInstruction: sanitizedSystem,
    contents: sanitizedContents,
    generationConfig: { responseMimeType: usePlainText ? 'text/plain' : 'application/json', maxOutputTokens: 8192, ...config }
  });

  if (payload.stream === true) {
    // A page from before the models could be chosen names none, and is answered as it always was
    const at = CHAT_MODELS.findIndex(m => m.id && m.id === payload.model);
    const how = payload.quick === true ? 'quick' : payload.deep === true ? 'deep' : 'plain';
    const pace = { join: CHAT_JOIN_MS[how], most: CHAT_WORD_MS[how] };
    if (at < 0) return streamChat(GEMINI_MODELS.map(model => ({ id: '', name: model, model })), () => bodyWith({}), env, corsHeaders, pace);
    return streamChat(chatLine(CHAT_MODELS[at]), who => bodyWith({
      maxOutputTokens: CHAT_TOKENS[how],
      thinkingConfig: { includeThoughts: true, thinkingLevel: who[how] }
    }), env, corsHeaders, pace);
  }

  const geminiRequestBody = bodyWith({});
  const res = await callGeminiGenerateContent(geminiRequestBody, env, corsHeaders, {
    stripFences: !usePlainText
  });
  if (res.error) return res.error;
  return jsonResponse({ text: res.text }, 200, corsHeaders);
}
