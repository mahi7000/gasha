import { z } from 'zod'
import { normalizeEthiopianPhone } from '@/utils/phone'

export const userSchema = z.object({
  id: z.string(),
  alias: z.string().nullable(),
  avatarKey: z.string().nullable(),
  phoneVerified: z.boolean(),
  language: z.enum(['am', 'en']),
  /** Agreed to the AI Check notice (FR-AI-12). Kept in the profile, not in a cookie. */
  aiConsent: z.boolean().default(false),
  /** New accounts cannot vote or sign until this time (FR-DIM-14). Null when there is no cool-down. */
  cooldownUntil: z.string().nullable().default(null),
})

export const otpRequestResponse = z.object({ resendAfterSeconds: z.number() })
export const verifyResponse = z.object({
  accessToken: z.string(),
  user: userSchema,
  isNewUser: z.boolean(),
})
export const okResponse = z.object({ ok: z.literal(true) })

export const AVATAR_KEYS = [
  'flower',
  'leaf',
  'sun',
  'moon',
  'star',
  'mountain',
  'bird',
  'shell',
] as const
export type AvatarKey = (typeof AVATAR_KEYS)[number]

/**
 * Form schemas return i18n keys as error messages; the field renders them
 * through t(), so validation text is translated like everything else.
 */
export const phoneLoginSchema = z.object({
  identifier: z.string().refine((value) => normalizeEthiopianPhone(value) !== null, {
    message: 'auth.errors.phoneInvalid',
  }),
  ageConfirmed: z.literal(true, { error: 'auth.errors.ageRequired' }),
})

export const emailLoginSchema = z.object({
  identifier: z.string().pipe(z.email({ error: 'auth.errors.emailInvalid' })),
  ageConfirmed: z.literal(true, { error: 'auth.errors.ageRequired' }),
})

export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { error: 'auth.errors.codeInvalid' }),
})

export const aliasSchema = z.object({
  alias: z.string().trim().max(24, { error: 'auth.errors.aliasTooLong' }).optional(),
})
