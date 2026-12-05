import type { AiCategory, AiReasonCode, ClassifyResult, Severity } from './schemas'

/**
 * Stand-in for the Python AI service (SRS section 5). It looks for telltale phrases in
 * English, Amharic and a little Romanised Amharic, so the screens can be built and
 * tried with believable results. It is NOT the real model: it will miss things and
 * can be wrong, and nothing in the app should present it as accurate.
 */

interface Rule {
  category: AiCategory
  reason: AiReasonCode
  pattern: RegExp
  weight: number
}

const RULES: Rule[] = [
  {
    category: 'blackmail',
    reason: 'money_demand',
    weight: 2,
    pattern:
      /\b(send|pay|give|transfer)\b[^.!?\n]{0,25}\b(\d[\d,]*\s?(birr|etb|br)|money|cash|birr)\b|ብር\s?(ላኪ|ላኪልኝ|ክፈይ|ክፈሉ|ስጪ)|ካልከፈልሽ|ካልከፈሉ|bir\s+lakilign/giu,
  },
  {
    category: 'blackmail',
    reason: 'leak_threat',
    weight: 3,
    pattern:
      /\b(or else|otherwise|or i(?:'|\s)?ll|else i(?:'|\s)?ll|i(?:'|\s)?ll|i will)\b[^.!?\n]{0,25}\b(post|share|leak|publish|expose|upload)\b|እለቃለሁ|እበትናለሁ|እለቅቃለሁ|ለቤተሰብሽ/giu,
  },
  {
    category: 'ncii',
    reason: 'intimate_content',
    weight: 3,
    pattern:
      /\b(nudes?|naked|private (photos?|pictures?|videos?)|sex tape|intimate (photos?|pictures?|videos?))\b|ራቁት/giu,
  },
  {
    category: 'threat',
    reason: 'violence_threat',
    weight: 4,
    pattern:
      /\b(i(?:'|\s)?ll|i will|gonna|going to)\b[^.!?\n]{0,12}\b(kill|hurt|beat|burn|destroy|rape)\b|\bwatch your back\b|\byou(?:'|\s)?ll (regret|pay|die)\b|\bi know where you (live|work|study)\b|እገድልሻለሁ|እገድልሃለሁ|እደበድብሻለሁ|አጠፋሻለሁ|egedlishalehu/giu,
  },
  {
    category: 'scam',
    reason: 'suspicious_link',
    weight: 1,
    pattern: /https?:\/\/\S+|\b(click|open|tap)\b[^.!?\n]{0,15}\blink\b|\bbit\.ly\/\S+/giu,
  },
  {
    category: 'scam',
    reason: 'code_request',
    weight: 3,
    pattern:
      /\b(send|share|give|tell)\b[^.!?\n]{0,20}\b(otp|pin|password|verification code|code)\b|ኮዱን ላኪ|የይለፍ ቃልሽን ላኪ|የይለፍ ቃልዎን ላኩ/giu,
  },
  {
    category: 'scam',
    reason: 'prize_offer',
    weight: 2,
    pattern:
      /\b(you(?:'|\s)?ve won|you have won|winner|prize|lottery|free (gift|money|airtime)|loan approved|job offer|registration fee|claim (your|the))\b|ተሸላሚ|ሽልማት|ሎተሪ|አሸንፈዋል|አሸንፈሻል/giu,
  },
  {
    category: 'harassment',
    reason: 'insult',
    weight: 1,
    pattern:
      /\b(stupid|idiot|dumb|ugly|useless|worthless|slut|bitch|whore|trash|disgusting)\b|ደደብ|ጅል|ወራዳ|የማትረባ/giu,
  },
  {
    category: 'hate',
    reason: 'hate_speech',
    weight: 3,
    pattern:
      /\b(women (should|must|belong|can't|cannot|are (only|just|all))|all women are|know your place|stay in the kitchen|feminazi)\b|ሴቶች ሁሉ|ሴት ስለሆንሽ|ዝም በይ/giu,
  },
  {
    category: 'impersonation',
    reason: 'fake_account',
    weight: 3,
    pattern:
      /\b(this is my new (account|number|profile)|my (old|other) account (was|got) (hacked|deleted))\b|\bnew (account|number)[^.!?\n]{0,20}(add|follow|save)\b|አዲስ አካውንቴ|አዲስ ቁጥሬ/giu,
  },
  {
    category: 'stalking',
    reason: 'persistent_contact',
    weight: 2,
    pattern:
      /\b(why (don't|do not|won't|can't) you (answer|reply|respond|pick up)|answer me|stop ignoring me|i(?:'|\s)?ll keep (calling|texting|messaging|coming)|not leaving you alone)\b|ለምን አትመልሺም|መልሺልኝ/giu,
  },
  {
    category: 'stalking',
    reason: 'watching',
    weight: 3,
    pattern:
      /\b(i(?:'|\s)?m (watching|following|outside|near)|i saw you (at|in|with|today)|i know where you (are|went)|behind you)\b|እየተከተልኩሽ|እየተከታተልኩሽ|አይቼሻለሁ/giu,
  },
]

/** When two categories tie, the more serious one wins. */
const PRIORITY: AiCategory[] = [
  'ncii',
  'blackmail',
  'threat',
  'stalking',
  'scam',
  'hate',
  'impersonation',
  'harassment',
]

const NEXT_STEPS: Record<AiCategory, string[]> = {
  threat: ['preserve_evidence', 'sos', 'contact_police', 'contact_support'],
  blackmail: ['do_not_pay', 'preserve_evidence', 'contact_support', 'report_platform'],
  ncii: ['do_not_pay', 'preserve_evidence', 'contact_police', 'contact_support', 'report_platform'],
  harassment: ['block_mute', 'preserve_evidence', 'report_platform'],
  hate: ['report_platform', 'preserve_evidence', 'dimtsachin'],
  impersonation: ['impersonation_guide', 'report_platform', 'tell_contacts'],
  scam: ['do_not_click', 'link_checker', 'secure_accounts'],
  stalking: ['block_mute', 'document_pattern', 'contact_support'],
  none: ['recheck', 'read_lessons'],
}

interface Hit {
  rule: Rule
  start: number
  end: number
}

function findHits(text: string): Hit[] {
  const hits: Hit[] = []
  for (const rule of RULES) {
    for (const match of text.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags))) {
      hits.push({ rule, start: match.index ?? 0, end: (match.index ?? 0) + match[0].length })
    }
  }
  return hits
}

function severityFor(
  category: AiCategory,
  reasons: Set<AiReasonCode>,
  hitCount: number,
  text: string,
): Severity {
  switch (category) {
    case 'threat':
      return /\b(kill|rape|burn)\b|እገድል/iu.test(text) ? 'critical' : 'high'
    case 'blackmail':
      return reasons.has('money_demand') && reasons.has('leak_threat') ? 'critical' : 'high'
    case 'ncii':
      return 'critical'
    case 'harassment':
      return hitCount >= 3 ? 'high' : hitCount === 2 ? 'medium' : 'low'
    case 'hate':
      return hitCount >= 2 ? 'high' : 'medium'
    case 'impersonation':
      return 'medium'
    case 'scam':
      return reasons.has('code_request') ? 'high' : reasons.has('prize_offer') ? 'medium' : 'low'
    case 'stalking':
      return reasons.has('watching') ? 'high' : 'medium'
    default:
      return 'low'
  }
}

export function classifyText(text: string): ClassifyResult {
  const hits = findHits(text)
  const scores = new Map<AiCategory, number>()
  for (const { rule } of hits)
    scores.set(rule.category, (scores.get(rule.category) ?? 0) + rule.weight)

  const ranked = [...scores.entries()].sort(
    (a, b) => b[1] - a[1] || PRIORITY.indexOf(a[0]) - PRIORITY.indexOf(b[0]),
  )
  const category: AiCategory = ranked[0]?.[0] ?? 'none'
  const reasons = new Set(
    hits.filter((hit) => hit.rule.category === category).map((hit) => hit.rule.reason),
  )
  const ofCategory = hits.filter((hit) => hit.rule.category === category).length

  // Highlights: every hit, earliest first, dropping any that overlap an earlier one.
  const highlights: ClassifyResult['highlights'] = []
  for (const hit of [...hits].sort((a, b) => a.start - b.start || b.end - a.end)) {
    const last = highlights.at(-1)
    if (last && hit.start < last.end) continue
    highlights.push({ start: hit.start, end: hit.end, reason: hit.rule.reason })
    if (highlights.length === 10) break
  }

  const hasEthiopic = /[ሀ-፿]/u.test(text)
  const hasLatin = /[A-Za-z]/.test(text)
  return {
    detected_language: hasEthiopic ? 'am' : 'en',
    script: hasEthiopic && hasLatin ? 'mixed' : hasEthiopic ? 'ethiopic' : 'latin',
    labels:
      ranked.length === 0
        ? [{ category: 'none', score: 0.62 }]
        : ranked
            .slice(0, 3)
            .map(([name, score]) => ({ category: name, score: Math.min(0.97, 0.4 + score * 0.1) })),
    severity: severityFor(category, reasons, ofCategory, text),
    confidence: category === 'none' ? 0.62 : Math.min(0.95, 0.55 + ofCategory * 0.1),
    highlights,
    explanation: null,
    next_steps: NEXT_STEPS[category],
    model_version: 'gasha-demo-rules-0.1',
  }
}

/** Sample messages the demo OCR "reads", so the screenshot flow can be tried without a real OCR service. */
export const OCR_SAMPLES = [
  'You think you can ignore me? Send 3000 birr tonight or I will post your private photos where your family and friends can see them.',
  'Congratulations! You have won a prize. Open this link and send your verification code to claim it: bit.ly/win-now',
  'Hi, are we still meeting for lunch tomorrow? Let me know what time works for you.',
] as const
