// Gemini JSON schemas and defensive server-side response normalizers.

import {
  VR_MOODS,
  HEALTH_GRADES,
  HEALTH_SEVERITIES,
  HEALTH_CATEGORIES,
  HEALTH_LP_RISKS
} from './config.js';
import { clampInt } from './http.js';

export const SPEECH_EVAL_SCHEMA = {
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
      required: ['lpAlignment', 'starStructure', 'pronunciationFluency', 'pacingTiming', 'impactSpecificity'],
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

export const MOCK_TURN_SCHEMA = {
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

export const MOCK_DEBRIEF_SCHEMA = {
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

export const HEALTH_AUDIT_SCHEMA = {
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

export function scoreToGrade(score) {
  if (score >= 93) return 'A+';
  if (score >= 87) return 'A';
  if (score >= 82) return 'A-';
  if (score >= 76) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 63) return 'B-';
  return 'C';
}

export function normalizeEvaluation(raw) {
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

export function normalizeMockTurn(raw, durationSec, fallbackText) {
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

export function normalizeMockDebrief(raw) {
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

export function normalizeHealthAudit(raw) {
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
