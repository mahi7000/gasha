/** The eight lesson categories (FR-EDU-01). Names and descriptions are in the i18n files. */
export const CATEGORY_IDS = [
  'accountSecurity',
  'privacy',
  'recognisingAbuse',
  'scams',
  'evidence',
  'rights',
  'gettingHelp',
  'supportingFriend',
] as const
export type CategoryId = (typeof CATEGORY_IDS)[number]

export const isCategoryId = (value: unknown): value is CategoryId =>
  typeof value === 'string' && (CATEGORY_IDS as readonly string[]).includes(value)

export interface LessonMeta {
  id: string
  category: CategoryId
  minutes: number
  /** Index of the right option for each quiz question. The same in every language. */
  answers: readonly number[]
  /** false until a legal adviser has read it (FR-EDU-04). Unreviewed lessons show a warning. */
  reviewed: boolean
}

/** The scam lessons cover the four patterns in FR-PROT-08: fake jobs, fake loans or prizes, romance scams, sextortion. */
export const LESSONS = [
  {
    id: 'strong-accounts',
    category: 'accountSecurity',
    minutes: 3,
    answers: [1, 1, 0],
    reviewed: true,
  },
  { id: 'private-profile', category: 'privacy', minutes: 3, answers: [1, 2, 1], reviewed: true },
  {
    id: 'spot-abuse',
    category: 'recognisingAbuse',
    minutes: 3,
    answers: [1, 1, 1],
    reviewed: true,
  },
  { id: 'fake-jobs', category: 'scams', minutes: 3, answers: [1, 1, 1], reviewed: true },
  { id: 'fake-prizes', category: 'scams', minutes: 3, answers: [1, 1, 1], reviewed: true },
  { id: 'romance-scams', category: 'scams', minutes: 3, answers: [1, 1, 1], reviewed: true },
  { id: 'sextortion', category: 'scams', minutes: 4, answers: [1, 1, 1], reviewed: true },
  { id: 'save-evidence', category: 'evidence', minutes: 3, answers: [1, 1, 1], reviewed: true },
  { id: 'know-rights', category: 'rights', minutes: 3, answers: [1, 1, 1], reviewed: false },
  { id: 'get-help', category: 'gettingHelp', minutes: 3, answers: [1, 1, 0], reviewed: true },
  {
    id: 'support-friend',
    category: 'supportingFriend',
    minutes: 3,
    answers: [1, 1, 1],
    reviewed: true,
  },
] as const satisfies readonly LessonMeta[]

export type LessonId = (typeof LESSONS)[number]['id']

export const lessonsIn = (category: CategoryId): readonly LessonMeta[] =>
  LESSONS.filter((lesson) => lesson.category === category)

export const findLesson = (id: string): LessonMeta | undefined =>
  LESSONS.find((lesson) => lesson.id === id)
