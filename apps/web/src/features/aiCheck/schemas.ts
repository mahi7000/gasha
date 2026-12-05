import { z } from 'zod'

/** The categories AI Check can name (FR-AI-03). */
export const AI_CATEGORIES = [
  'harassment',
  'threat',
  'blackmail',
  'hate',
  'impersonation',
  'scam',
  'ncii',
  'stalking',
  'none',
] as const
export type AiCategory = (typeof AI_CATEGORIES)[number]

export const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const
export type Severity = (typeof SEVERITIES)[number]

/** Why a phrase was highlighted. Each code has a plain sentence in the i18n files. */
export const AI_REASON_CODES = [
  'money_demand',
  'leak_threat',
  'intimate_content',
  'violence_threat',
  'insult',
  'hate_speech',
  'suspicious_link',
  'code_request',
  'prize_offer',
  'fake_account',
  'persistent_contact',
  'watching',
] as const
export type AiReasonCode = (typeof AI_REASON_CODES)[number]
export const isAiReason = (code: string): code is AiReasonCode =>
  (AI_REASON_CODES as readonly string[]).includes(code)

/** Advice the result can give. Each code has a sentence in the i18n files, and some have a link. */
export const AI_STEP_CODES = [
  'do_not_pay',
  'preserve_evidence',
  'contact_support',
  'contact_police',
  'sos',
  'block_mute',
  'report_platform',
  'impersonation_guide',
  'tell_contacts',
  'do_not_click',
  'link_checker',
  'secure_accounts',
  'document_pattern',
  'dimtsachin',
  'recheck',
  'read_lessons',
] as const
export type AiStepCode = (typeof AI_STEP_CODES)[number]
export const isAiStep = (code: string): code is AiStepCode =>
  (AI_STEP_CODES as readonly string[]).includes(code)

/** The response contract between the Node API and the AI service (SRS 5.3). */
export const classifySchema = z.object({
  detected_language: z.string(),
  script: z.enum(['ethiopic', 'latin', 'mixed']),
  labels: z.array(z.object({ category: z.enum(AI_CATEGORIES), score: z.number() })),
  severity: z.enum(SEVERITIES),
  confidence: z.number(),
  highlights: z.array(z.object({ start: z.number(), end: z.number(), reason: z.string() })),
  /** Plain-language reason from the service, when it gives one. */
  explanation: z.string().nullable(),
  next_steps: z.array(z.string()),
  model_version: z.string(),
})
export type ClassifyResult = z.infer<typeof classifySchema>

/** A result together with the text it was made from. */
export interface Analysis {
  text: string
  result: ClassifyResult
}

export const ocrSchema = z.object({
  text: z.string(),
  confidence: z.number(),
})
