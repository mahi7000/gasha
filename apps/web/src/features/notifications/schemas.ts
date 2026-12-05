import { z } from 'zod'

/** The kinds of update a person can get (FR-NOTIF-02). Titles are in the i18n files. */
export const NOTIFICATION_TYPES = [
  'status_change',
  'milestone',
  'institution_response',
  'directory_update',
  'tip',
  'reminder',
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export const notificationSchema = z.object({
  id: z.string(),
  type: z.enum(NOTIFICATION_TYPES),
  /** Details for the in-app inbox only. A push message never carries them (FR-NOTIF-01). */
  payload: z.record(z.string(), z.union([z.string(), z.number(), z.null()])),
  readAt: z.string().nullable(),
  createdAt: z.string(),
})
export type AppNotification = z.infer<typeof notificationSchema>

export const notificationListSchema = z.array(notificationSchema)

export const preferencesSchema = z.object({
  types: z.record(z.string(), z.boolean()),
  quietHours: z.object({ enabled: z.boolean(), from: z.string(), to: z.string() }),
})
export type NotificationPreferences = z.infer<typeof preferencesSchema>

export const defaultPreferences = (): NotificationPreferences => ({
  types: Object.fromEntries(NOTIFICATION_TYPES.map((type) => [type, true])),
  quietHours: { enabled: false, from: '22:00', to: '07:00' },
})
