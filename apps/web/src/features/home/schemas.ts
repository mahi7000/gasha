import { z } from 'zod'

export const homeSchema = z.object({
  safetyScore: z.number(),
  nextStep: z.object({ id: z.string() }).nullable(),
  tip: z.object({ id: z.string() }).nullable(),
  featuredCampaign: z.unknown().nullable(),
})

export type HomeData = z.infer<typeof homeSchema>
