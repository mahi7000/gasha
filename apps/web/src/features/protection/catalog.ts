/**
 * What the Security Checkup covers (FR-PROT-01, FR-PROT-02). Platforms and topics are
 * data, not copy: titles and explanations are in the i18n files, and the per-platform
 * step lists are loaded on demand from ./content.
 */
export const PLATFORMS = [
  'facebook',
  'instagram',
  'tiktok',
  'telegram',
  'whatsapp',
  'google',
] as const
export type PlatformId = (typeof PLATFORMS)[number]

/** Product names are the same in every language, so they are not translated. */
export const PLATFORM_NAMES: Record<PlatformId, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  google: 'Google / Gmail',
}

/** Ordered by how much each step protects an account, which is also the "next step" order. */
export const TOPICS = [
  'twoFactor',
  'password',
  'recovery',
  'privacy',
  'loginAlerts',
  'devices',
  'messaging',
  'phoneNumber',
] as const
export type TopicId = (typeof TOPICS)[number]

/** Not every topic exists on every platform (for example WhatsApp cannot hide a phone number). */
export const CHECKUP_ITEMS = {
  facebook: [
    'password',
    'twoFactor',
    'loginAlerts',
    'privacy',
    'messaging',
    'phoneNumber',
    'recovery',
    'devices',
  ],
  instagram: [
    'password',
    'twoFactor',
    'loginAlerts',
    'privacy',
    'messaging',
    'recovery',
    'devices',
  ],
  tiktok: ['password', 'twoFactor', 'privacy', 'messaging', 'devices'],
  telegram: ['twoFactor', 'privacy', 'phoneNumber', 'messaging', 'devices'],
  whatsapp: ['twoFactor', 'privacy', 'messaging', 'devices'],
  google: ['password', 'twoFactor', 'loginAlerts', 'recovery', 'devices'],
} as const satisfies Record<PlatformId, readonly TopicId[]>

export type ItemId = {
  [P in PlatformId]: `${P}.${(typeof CHECKUP_ITEMS)[P][number]}`
}[PlatformId]

export const ALL_ITEM_IDS: readonly ItemId[] = PLATFORMS.flatMap((platform) =>
  (CHECKUP_ITEMS[platform] as readonly TopicId[]).map((topic) => `${platform}.${topic}` as ItemId),
)

export const itemId = (platform: PlatformId, topic: TopicId): ItemId =>
  `${platform}.${topic}` as ItemId

export function parseItemId(id: string): { platform: PlatformId; topic: TopicId } | null {
  const [platform, topic] = id.split('.')
  const known = (PLATFORMS as readonly string[]).includes(platform ?? '')
  if (!known || !(TOPICS as readonly string[]).includes(topic ?? '')) return null
  return ALL_ITEM_IDS.includes(id as ItemId)
    ? { platform: platform as PlatformId, topic: topic as TopicId }
    : null
}

export const isPlatformId = (value: unknown): value is PlatformId =>
  typeof value === 'string' && (PLATFORMS as readonly string[]).includes(value)

/** Items for one platform, in checklist order. */
export const itemsFor = (platform: PlatformId): readonly TopicId[] => CHECKUP_ITEMS[platform]

/** Where a screenshot for a step lives. Missing files are simply not shown. */
export const guideImageUrl = (platform: PlatformId, name: string, step: number) =>
  `/guides/${platform}/${name}-${step}.webp`
