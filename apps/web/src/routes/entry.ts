import type { SessionStatus } from '@/store/session'

interface EntryInput {
  languageChosen: boolean
  onboardingDone: boolean
  status: SessionStatus
}

/**
 * Where a visitor belongs. Returns null when they may stay (signed in).
 * First launch goes language, then onboarding; everyone else lands on the welcome screen.
 */
export function resolveEntry({
  languageChosen,
  onboardingDone,
  status,
}: EntryInput): string | null {
  if (status === 'authenticated') return null
  if (!languageChosen) return '/language'
  if (!onboardingDone) return '/onboarding'
  return '/welcome'
}
