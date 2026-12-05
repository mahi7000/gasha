import type { Language } from '@/i18n'
import type { CheckupSteps, ImpersonationContent } from './types'

/**
 * Guide text is long and only needed on a few screens, so it is loaded when one of
 * them opens (keeps the first download small) and then kept for the session.
 */
export async function loadCheckupSteps(language: Language): Promise<CheckupSteps> {
  return language === 'am' ? (await import('./steps.am')).steps : (await import('./steps.en')).steps
}

export async function loadImpersonation(language: Language): Promise<ImpersonationContent> {
  return language === 'am'
    ? (await import('./impersonation.am')).impersonation
    : (await import('./impersonation.en')).impersonation
}
