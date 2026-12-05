import { delay, http, HttpResponse } from 'msw'
import { readCheckup } from '@/features/protection/mocks'
import { fail, userFromAuth } from '@/mocks/helpers'

const TIPS = ['links', 'privacy', 'evidence'] as const

/** Day of the year, or week of the year when the person chose weekly tips. */
function tipIndex(frequency: string | null): number {
  const now = new Date()
  const day = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000)
  return frequency === 'weekly' ? Math.floor(day / 7) : day
}

export const homeHandlers = [
  http.get('*/v1/home', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const frequency = new URL(request.url).searchParams.get('freq')
    await delay(700)
    const checkup = readCheckup(user.id)
    return HttpResponse.json({
      safetyScore: checkup.score,
      nextStep: checkup.nextItemId ? { id: checkup.nextItemId } : null,
      tip: frequency === 'off' ? null : { id: TIPS[tipIndex(frequency) % TIPS.length] },
      featuredCampaign: null,
    })
  }),
]
