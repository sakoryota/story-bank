// Module 01: App Storage Keys, 16 Amazon Leadership Principles Guide, Clusters & Script Parsers.

const STORAGE_KEY = 'story_bank_hub_v6';
const LEGACY_KEYS = ['story_bank_hub_v5', 'story_bank_hub_v4', 'story_bank_hub_v3'];
const REFRESHED_IPT_IDS = new Set(['S4', 'S5', 'S6']);
const AI_WORKER_URL_KEY = 'story_bank_ai_worker_url_v1';
const AI_CHATS_STORAGE_KEY = 'story_bank_ai_chats_v1';
const VR_HISTORY_STORAGE_KEY = 'story_bank_vr_history_v1';
const APP_RELEASE = 31; // raise it with every release, then run node tools/castle/stamp.mjs: sw.js and index.html repeat it
const SYNC_META_STORAGE_KEY = 'story_bank_sync_meta_v1';
const TOWN_COPY_STORAGE_KEY = 'story_bank_town_v1';
const SYNC_BROADCAST_NAME = 'story-bank-sync-v1';
const SYNC_SALT_STR = 'story-bank-zk-sync-salt-v1';
const DEFAULT_AI_WORKER_URL = 'https://story-bank-ai.ryotasako.workers.dev';
const VAULT_REMEMBER_KEY = 'story_bank_vault_key_v1';
const THEME_PREF_KEY = 'story_bank_theme_v1';

const LP_ORDER = [
  'Bias for Action',
  'Customer Obsession',
  'Deliver Results',
  'Dive Deep',
  'Earn Trust',
  'Learn and Be Curious',
  'Ownership',
  'Think Big',
  'Are Right, A Lot',
  'Frugality',
  'Have Backbone; Disagree and Commit',
  'Invent and Simplify',
  'Insist on the Highest Standards',
  "Strive to Be Earth's Best Employer",
  'Hire and Develop the Best',
  'Success and Scale Bring Broad Responsibility'
];

const LP_GUIDE = {
  'Bias for Action': {
    short: 'Bias for Action',
    en: 'Speed matters. Many decisions are reversible (two-way doors) and do not need extensive study. Value calculated risk taking.',
    ja: 'スピード重視。可逆的な判断（やり直せる判断）は完璧を待たず、リスクを見極めて素早く動く。',
    cue: 'Bar Raiser Cue: Decisive movement with incomplete info · two-way-door velocity',
    keywords: ['bias for action', 'rather than waiting', 'without waiting', 'stepped in', 'stepped up', 'immediately', 'fast', 'faster', 'quick', 'quickly', 'speed', 'rapid', 'accelerated', 'urgent', 'two-way door', 'in half', 'half the time', 'shipped', 'decisive', 'acted']
  },
  'Customer Obsession': {
    short: 'Customer Obsession',
    en: 'Start with the customer and work backwards. Work vigorously to earn and keep customer trust over competitors.',
    ja: '競合ではなく顧客起点で考え、現場のペインから逆算して信頼を勝ち取る。',
    cue: 'Bar Raiser Cue: Direct customer pain discovery · prioritizing user trust over convenience',
    keywords: ['customer', 'user', 'rider', 'passenger', 'operator', 'driver', 'client', 'pain point', 'feedback', 'interview', 'field', 'usability', 'experience', 'retention', 'adoption', 'satisfaction', 'nps', 'obsess', 'onboarding', 'ux']
  },
  'Deliver Results': {
    short: 'Deliver Results',
    en: 'Focus on the key inputs and deliver them with the right quality and in a timely fashion despite setbacks.',
    ja: '逆境や障害があっても言い訳せず、重要な指標に集中して期待以上の成果を出し切る。',
    cue: 'Bar Raiser Cue: High bar + quantified business outcome · execution through obstacles',
    keywords: ['as a result', 'delivered', 'completed', 'released', 'launched', 'achieved', 'exceeded', 'on time', 'ahead of schedule', 'deadline', 'target', 'kpi', 'revenue', 'growth', 'impact', 'outcome', 'reduced', 'increased', 'cut', 'saved', '%', 'roi']
  },
  'Dive Deep': {
    short: 'Dive Deep',
    en: 'Operate at all levels, stay connected to the details, audit frequently, and be skeptical when metrics and anecdote differ.',
    ja: '細部まで自ら把握し、一次データと現場の違和感から根本原因（真因）を突き止める。',
    cue: 'Bar Raiser Cue: Going beneath surface symptoms to primary data and root cause',
    keywords: ['root cause', 'dive deep', 'deep dive', 'data', 'metric', 'metrics', 'log', 'logs', 'analy', 'audit', 'diagnos', 'investigat', 'detail', 'details', 'funnel', 'telemetry', 'granul', 'measured', 'bottleneck', 'anomaly', 'traced', 'dug into']
  },
  'Earn Trust': {
    short: 'Earn Trust',
    en: 'Listen attentively, speak candidly, and treat others respectfully. Vocally self-critical, even when awkward.',
    ja: '傾聴し率直に話し、敬意を払う。過ちも誠実に認めて周囲や関係者の信頼を築く。',
    cue: 'Bar Raiser Cue: Transparency · admitting mistakes · aligning skeptical partners',
    keywords: ['trust', 'transparent', 'transparency', 'honest', 'candid', 'listen', 'aligned', 'alignment', 'cross-team', 'stakeholder', 'partner', 'credib', 'empathy', 'apolog', 'mistake', 'owned up', 'shared', 'sync', 'collaborat']
  },
  'Learn and Be Curious': {
    short: 'Learn & Curious',
    en: 'Never done learning and always seek to improve yourself. Curious about new possibilities and act to explore them.',
    ja: '現状に満足せず学び続け、新しい領域やツールを進んで試して可能性を広げる。',
    cue: 'Bar Raiser Cue: Proactive learning outside comfort zone · applying new skills to results',
    keywords: ['learned', 'learning', 'curious', 'studied', 'experiment', 'prototype', 'explored', 'research', 'genai', 'claude', 'llm', 'new tool', 'new tech', 'adapted', 'skill', 'taught me', 'looking back', 'self-taught']
  },
  'Ownership': {
    short: 'Ownership',
    en: 'Think long term and never sacrifice long-term value for short-term results. Act on behalf of the entire company; never say "not my job."',
    ja: '長期視点で会社全体のために考え、「担当外」と言わずオーナーとして責任を背負う。',
    cue: 'Bar Raiser Cue: Stepping beyond formal scope · long-term accountability ("I" not "we")',
    keywords: ['ownership', 'owned', 'owning', 'acting', 'stepped up', 'stepped in', 'vacuum', 'formal delegation', 'end-to-end', 'long-term', 'accountab', 'responsibility', 'took charge', 'drove', 'led', 'leading', 'my team', 'outside my scope', 'beyond my role']
  },
  'Think Big': {
    short: 'Think Big',
    en: 'Thinking small is a self-fulfilling prophecy. Create and communicate a bold direction that inspires results.',
    ja: '小さくまとまらず大胆なビジョンを描き、新しいスケールや方向性を切り拓く。',
    cue: 'Bar Raiser Cue: Challenging constraints · scalable vision that reshaped direction',
    keywords: ['vision', 'scale', 'scaling', 'platform', 'roadmap', 'strategy', 'bold', 'transform', 'rethink', 'rethinking', 'expand', 'expansion', 'multi-year', 'architecture', 'version 2', 'v2', 'rebuild', 'business growth', 'future', 'ecosystem']
  },
  'Are Right, A Lot': {
    short: 'Are Right, A Lot',
    en: 'Have strong judgment and good instincts. Seek diverse perspectives and work to disconfirm your own beliefs.',
    ja: '強い判断力を持ちつつ多様な視点を取り入れ、自分の仮説も疑って正しい決断を下す。',
    cue: 'Bar Raiser Cue: Decision quality under ambiguity · actively seeking disconfirming data',
    keywords: ['judgment', 'decision', 'decided', 'hypothesis', 'tradeoff', 'trade-off', 'perspective', 'disconfirm', 'validated', 'right call', 'bet', 'priorit', 'evaluated', 'compared', 'option', 'criteria', 'forecast', 'predicted']
  },
  'Frugality': {
    short: 'Frugality',
    en: 'Accomplish more with less. Constraints breed resourcefulness, self-sufficiency, and invention.',
    ja: '少ないリソースでより大きな成果を出す。制約を言い訳にせず工夫と仕組みで突破する。',
    cue: 'Bar Raiser Cue: Multiplying output without adding headcount or budget',
    keywords: ['budget', 'cost', 'small team', 'six-person', 'lean', 'without hiring', 'resource', 'constraint', 'short-handed', 'down two', 'multiply', 'reus', 'frugal', 'limited', 'headcount', 'zero extra', 'cheaper', 'efficiency']
  },
  'Have Backbone; Disagree and Commit': {
    short: 'Disagree & Commit',
    en: 'Respectfully challenge decisions when you disagree, even when uncomfortable. Once determined, commit wholly.',
    ja: '納得できない判断には敬意を持ってデータで異議を唱え、決まったら全力でコミットする。',
    cue: 'Bar Raiser Cue: Data-backed pushback against hierarchy · full commitment after alignment',
    keywords: ['disagree', 'backbone', 'pushback', 'pushed back', 'challenged', 'escalat', 'convinc', 'commit', 'committed', 'compromise', 'debate', 'respectful', 'skeptic', 'opposed', 'conflict', 'objection', 'stood firm', 'spoke up']
  },
  'Invent and Simplify': {
    short: 'Invent & Simplify',
    en: 'Expect and require innovation and invention from your team and always find ways to simplify.',
    ja: '革新とシンプル化を求め、複雑なプロセスや無駄を削ぎ落として新しい解を作る。',
    cue: 'Bar Raiser Cue: Eliminating complexity · building durable self-serve mechanisms',
    keywords: ['invent', 'simplif', 'automat', 'eliminat', 'abolished', 'standardized', 'template', 'single source of truth', 'workflow', 'streamlin', 'back-and-forth', 'manual', 'bottleneck', 'genai', 'claude', 'redesign', 'mechanism', 'self-serve']
  },
  'Insist on the Highest Standards': {
    short: 'Highest Standards',
    en: 'Have relentlessly high standards. Continually raise the bar and ensure defects are fixed at the root.',
    ja: '妥協せず高い基準を掲げ続け、欠陥を下流に流さず根本から品質を引き上げる。',
    cue: 'Bar Raiser Cue: Refusing to ship sub-bar work · systemic quality mechanisms',
    keywords: ['standard', 'standards', 'quality', 'bar', 'defect', 'bug', 'code review', 'test generation', 'testing', 'rigor', 'reliability', 'safety', 'zero', 'refused', 'polish', 'sla', 'latency', 'accuracy', 'without dropping']
  },
  "Strive to Be Earth's Best Employer": {
    short: 'Best Employer',
    en: 'Create a safer, more productive, higher performing, more diverse, and more just work environment.',
    ja: '安全で生産的かつ公正な環境をつくり、メンバーが成長・活躍できるチームを育てる。',
    cue: 'Bar Raiser Cue: Psychological safety · sustainable team health & inclusion',
    keywords: ['employer', 'burnout', 'morale', 'inclusive', 'culture', 'wellbeing', 'parental', 'support', 'psychological', 'safe', 'empower', 'team health', 'retention', 'workload', 'sustainable', 'work-life']
  },
  'Hire and Develop the Best': {
    short: 'Hire & Develop',
    en: 'Raise the performance bar with every hire and promotion. Recognize exceptional talent and coach people to grow.',
    ja: '採用・昇進のたびに基準を引き上げ、優秀な人材を見極めて育成・抜擢する。',
    cue: 'Bar Raiser Cue: Raising hiring rubrics · candid coaching that leveled someone up',
    keywords: ['hire', 'hired', 'hiring', 'recruit', 'mentor', 'coach', 'rubric', 'onboarding', 'promoted', 'junior', 'talent', 'interview', 'grow', 'develop', 'career', '1-on-1', '1:1', 'delegat', 'upskill']
  },
  'Success and Scale Bring Broad Responsibility': {
    short: 'Broad Responsibility',
    en: 'Recognize that scale brings broader impact on communities, safety, and society—leave things better than you found them.',
    ja: '規模が大きいからこそ社会・地域・安全への影響に責任を持ち、より良い未来を残す。',
    cue: 'Bar Raiser Cue: Balancing business goals with public safety, ethics, and long-term trust',
    keywords: ['society', 'public', 'municip', 'local government', 'regulat', 'compliance', 'ethics', 'privacy', 'community', 'sustainability', 'safety', 'broad responsibility', 'autonomous', 'citizen', 'trust', 'long-term impact']
  }
};

const CLUSTERS = [
  { key: 'Customer & Product', short: 'Customer', label: '01 · Customer & Product', jp: '現場観察・シンプル化', color: 'teal' },
  { key: 'Scale & Architecture', short: 'Scale & Tech', label: '02 · Scale, Tech & Ambiguity', jp: '大規模化・設計・曖昧さ突破', color: 'indigo' },
  { key: 'Conflict & Influence', short: 'Conflict', label: '03 · Conflict & High Standards', jp: '権限なき交渉・対立・品質死守', color: 'terra' },
  { key: 'People & Hiring', short: 'People', label: '04 · People & Leadership', jp: '採用基準・育成・チーム牽引', color: 'olive' }
];

function getClusterMeta(clusterKey) {
  return CLUSTERS.find(c => c.key === clusterKey) || CLUSTERS[0];
}

const SCRIPT_LP_COLORS = ['indigo', 'teal', 'terra', 'olive', 'plum'];
function getStoryLpColor(story, lpName) {
  const idx = (story.lps || []).findIndex(x => x.lp === lpName);
  if (idx === -1) return 'indigo';
  const baseColor = getClusterMeta(story.cluster).color;
  const ordered = [baseColor, ...SCRIPT_LP_COLORS.filter(c => c !== baseColor)];
  return ordered[idx % ordered.length];
}

const LP_KEYWORD_PATTERNS = {};
function compileLpKeywordRegex(kw) {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (kw === '%') return /%/;
  const prefixStems = new Set([
    'analy', 'diagnos', 'investigat', 'granul', 'credib', 'apolog',
    'collaborat', 'accountab', 'priorit', 'reus', 'escalat', 'convinc',
    'simplif', 'automat', 'eliminat', 'streamlin', 'delegat', 'municip', 'regulat'
  ]);
  if (prefixStems.has(kw)) return new RegExp('\\b' + escaped + '[a-z]*', 'i');
  return new RegExp('\\b' + escaped + '\\b', 'i');
}
Object.entries(LP_GUIDE).forEach(([lp, info]) => {
  LP_KEYWORD_PATTERNS[lp] = (info.keywords || []).map(kw => ({
    kw,
    weight: kw.includes(' ') ? 3.2 : 1.8,
    re: compileLpKeywordRegex(kw)
  }));
});

function splitScriptSentences(text) {
  const src = String(text || '');
  if (!src.trim()) return [];
  const placeholders = [];
  const mask = (m) => { placeholders.push(m); return '__MSK' + (placeholders.length - 1) + '__'; };
  const masked = src
    .replace(/(^|\n)(\s*\d+)\.(?=\s)/g, (_, p1, p2) => p1 + p2 + '__NUMDOT__')
    .replace(/\b(?:e\.g\.|i\.e\.|Ph\.D\.)/gi, mask)
    .replace(/\bU\.S\.(?!\s+[A-Z])/g, mask)
    .replace(/\bU\.S\.(?=\s+[A-Z])/g, 'U__DOT__S.')
    .replace(/\b(?:vs|etc|Mr|Mrs|Ms|Dr|Sr|Jr|No|Inc|Ltd|Corp|Co|St|v\d+)\./gi, mask)
    .replace(/\b[A-Za-z0-9_-]+\.(?:js|ts|py|go|io|ai|com|org|net|dev|app|gov)\b/gi, mask)
    .replace(/(\d)\.(\d)/g, '$1__DEC__$2')
    .replace(/(\d)\.(\d)/g, '$1__DEC__$2');

  const rawParts = masked.match(/[^.!?。！？\n]+(?:[.!?。！？]+["'”’」』)]*)?|\n+/g) || [masked];
  const out = [];
  for (const part of rawParts) {
    const restored = part
      .replace(/__NUMDOT__/g, '.')
      .replace(/__DOT__/g, '.')
      .replace(/__DEC__/g, '.')
      .replace(/__MSK(\d+)__/g, (_, i) => placeholders[Number(i)]);
    if (/^\s+$/.test(restored)) {
      if (out.length) out[out.length - 1].trail += restored;
      else out.push({ text: '', trail: restored, isBreak: true });
    } else {
      const m = restored.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (m[1]) {
        if (out.length) out[out.length - 1].trail += m[1];
        else out.push({ text: '', trail: m[1], isBreak: true });
      }
      out.push({ text: m[2], trail: m[3], isBreak: false });
    }
  }
  return out.filter(s => s.text || s.trail);
}

function extractContentTokens(str) {
  const stop = new Set(['the','and','that','this','with','from','into','for','was','were','are','have','had','our','their','they','them','about','when','what','where','which','while','just','more','than','very','also','only','over','then','been','being','would','could','should','there','here','your','want','will','make','made','good','example','story','team','work','working','time','year','years','month','months','project','company']);
  return new Set(
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && !stop.has(w))
  );
}

function computeStoryScriptLpTags(story) {
  const lps = story.lps || [];
  const sections = ['open', 'st', 'action', 'result'];
  const manual = story.scriptLpMap || {};
  const parsed = {};
  const lpAngleTokens = {};
  lps.forEach(item => {
    lpAngleTokens[item.lp] = extractContentTokens((item.leadEn || '') + ' ' + (item.closeEn || ''));
  });

  const allEntries = [];
  sections.forEach(secKey => {
    const sents = splitScriptSentences(story.script ? story.script[secKey] : '');
    parsed[secKey] = sents;
    sents.forEach((sent, idx) => {
      if (!sent.text) return;
      const mapKey = secKey + ':' + idx;
      const lower = sent.text.toLowerCase();
      const sentTokens = extractContentTokens(sent.text);
      const scores = {};
      lps.forEach((item, lpIdx) => {
        const patterns = LP_KEYWORD_PATTERNS[item.lp] || [];
        let score = 0;
        for (const p of patterns) {
          if (p.re.test(sent.text)) score += p.weight;
        }
        const angToks = lpAngleTokens[item.lp];
        if (angToks && angToks.size) {
          let overlap = 0;
          sentTokens.forEach(tok => { if (angToks.has(tok)) overlap += 1; });
          score += Math.min(overlap * 1.1, 3.3);
        }
        if (secKey === 'open' && lpIdx === 0) score += 0.4;
        if (secKey === 'result' && item.lp === 'Deliver Results') score += 0.8;
        if (secKey === 'result' && (lower.includes('taught me') || lower.includes('looking back') || lower.includes('lesson'))) {
          score += lpIdx === 0 ? 0.6 : 0.3;
        }
        scores[item.lp] = score;
      });
      allEntries.push({ secKey, idx, mapKey, scores });
    });
  });

  const assigned = {};
  const explicitClear = new Set();
  const usedLps = new Set();
  allEntries.forEach(entry => {
    if (Object.prototype.hasOwnProperty.call(manual, entry.mapKey)) {
      const val = manual[entry.mapKey];
      if (val === '') {
        assigned[entry.mapKey] = '';
        explicitClear.add(entry.mapKey);
        return;
      }
      if (val && lps.some(x => x.lp === val)) {
        assigned[entry.mapKey] = val;
        usedLps.add(val);
        return;
      }
    }
    let bestLp = '';
    let bestScore = 0;
    lps.forEach(item => {
      const sc = entry.scores[item.lp] || 0;
      if (sc > bestScore) { bestScore = sc; bestLp = item.lp; }
    });
    if (bestScore >= 1.8) {
      assigned[entry.mapKey] = bestLp;
      usedLps.add(bestLp);
    } else {
      assigned[entry.mapKey] = '';
    }
  });

  lps.forEach(item => {
    if (usedLps.has(item.lp)) return;
    let bestEntry = null;
    let bestScore = 0.7;
    allEntries.forEach(entry => {
      if (explicitClear.has(entry.mapKey) || assigned[entry.mapKey]) return;
      const sc = entry.scores[item.lp] || 0;
      if (sc > bestScore) { bestScore = sc; bestEntry = entry; }
    });
    if (bestEntry) {
      assigned[bestEntry.mapKey] = item.lp;
      usedLps.add(item.lp);
    }
  });

  return { parsed, assigned };
}

function parseStarScriptBlob(raw) {
  const text = String(raw || '').replace(/\r\n/g, '\n').trim();
  if (!text) return null;
  const cleanQuotes = (s) => s.trim().replace(/^["\u201C\u201D「『]+|["\u201C\u201D」』]+$/g, '').trim();
  const headingRe = /^(?:#{1,4}\s+|[-*]\s+|\d+[.)]\s+)?(?:\*\*\s*)?(?:\d+[.)]\s+)?(Opening|Situation\s*(?:&|and|\/)\s*Task|Situation|Task|Actions?|Result\s*(?:&|and|\/)\s*Closing|Results?|Closing|オープニング|導入|状況(?:と課題|・課題)?|課題|行動|アクション|結果(?:と学び|・学び)?|学び)(?:\s*\([^)]*\))?(?:\s*\*\*)?\s*(?:(?::|：)\s*(?:\*\*\s*)?(.*)|(?:\*\*\s*)?$)/i;
  const buckets = { open: [], st: [], action: [], result: [] };
  let current = 'open';
  let sawHeading = false;
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    const m = trimmed.match(headingRe);
    if (m) {
      sawHeading = true;
      const h = m[1].toLowerCase();
      if (h.startsWith('open') || h === 'オープニング' || h === '導入') current = 'open';
      else if (h.startsWith('sit') || h === 'task' || h.startsWith('状況') || h === '課題') current = 'st';
      else if (h.startsWith('act') || h === '行動' || h === 'アクション') current = 'action';
      else current = 'result';
      const inlineBody = (m[2] || '').replace(/^\*\*\s*/, '').trim();
      if (inlineBody) buckets[current].push(inlineBody);
    } else {
      buckets[current].push(line);
    }
  }
  if (!sawHeading) {
    const paras = text.split(/\n\s*\n+/).map(cleanQuotes).filter(Boolean);
    if (paras.length >= 4) {
      return {
        open: paras[0],
        st: paras[1],
        action: paras.slice(2, -1).join('\n\n'),
        result: paras[paras.length - 1]
      };
    }
    return null;
  }
  return {
    open: cleanQuotes(buckets.open.join('\n')),
    st: cleanQuotes(buckets.st.join('\n')),
    action: cleanQuotes(buckets.action.join('\n')),
    result: cleanQuotes(buckets.result.join('\n'))
  };
}
