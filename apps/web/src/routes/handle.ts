import type am from '@/i18n/am.json'

export type ScreenKey = keyof typeof am.screens

/** Per-route settings read by the layouts through useMatches(). */
export interface RouteHandle {
  /** Title shown as the page H1 in the top bar. */
  titleKey?: ScreenKey
  /** The page renders its own H1 (for example Home). */
  hideTitle?: boolean
  /** Show a back arrow. */
  back?: boolean
  /** Screen shows private content: adds the Quick Exit chip and shortcuts. */
  sensitive?: boolean
}
