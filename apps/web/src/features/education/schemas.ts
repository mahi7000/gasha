import { z } from 'zod'

export const progressSchema = z.object({
  completed: z.array(z.string()),
  bookmarks: z.array(z.string()),
  /** Quiz score (number right) for each finished lesson. */
  scores: z.record(z.string(), z.number()),
})
export type Progress = z.infer<typeof progressSchema>
