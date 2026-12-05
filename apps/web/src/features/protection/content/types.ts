import type { ItemId, PlatformId } from '../catalog'

/** Three short steps per checkup item. Typed as a full record, so a missing item will not compile. */
export type CheckupSteps = Record<ItemId, readonly string[]>

/** Steps for reporting a fake account on each platform, and the text to send with the report. */
export interface ImpersonationContent {
  steps: Record<PlatformId, readonly string[]>
  /** `{{account}}` is replaced with what the person types, or a blank to fill in. */
  reportText: string
  /** Shown in place of `{{account}}` until the person types the fake account's link or name. */
  blank: string
}
