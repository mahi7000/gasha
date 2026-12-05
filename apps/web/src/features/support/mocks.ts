import { delay, http, HttpResponse } from 'msw'
import { fail, userFromAuth } from '@/mocks/helpers'
import { demoOrganisations } from './data'
import type { Need, TriageAnswers } from './schemas'

const needsByIncident: Record<TriageAnswers['incident'], Need[]> = {
  blackmail: ['police', 'legal', 'counselling'],
  threat: ['police', 'legal', 'counselling'],
  harassment: ['counselling', 'digital', 'legal'],
  scam: ['digital', 'police'],
  impersonation: ['digital', 'police'],
  other: ['counselling', 'legal'],
}

/** Rule-based "Help me choose" (SRS 5.4 allows this in v1). Danger comes first, then what she asked for. */
function triage(answers: TriageAnswers) {
  const wanted: Need[] = []
  if (answers.danger) wanted.push('hotline', 'police', 'shelter')
  wanted.push(
    answers.need === 'police' ? 'police' : answers.need,
    ...needsByIncident[answers.incident],
  )
  const needs = [...new Set(wanted)].slice(0, 4)

  const organisations = demoOrganisations()
    .filter((org) => org.needs.some((need) => needs.includes(need)))
    // A hotline reaches everyone; anything else should be in her city when she gave one.
    .filter((org) => answers.city === 'any' || org.city === answers.city || org.type === 'hotline')
    .map((org) => ({
      org,
      rank: Math.min(...org.needs.map((need) => (needs.includes(need) ? needs.indexOf(need) : 99))),
    }))
    .sort((a, b) => a.rank - b.rank || b.org.lastVerified.localeCompare(a.org.lastVerified))
    .slice(0, 6)
    .map(({ org }) => org)

  return { needs, organisations, urgent: answers.danger }
}

export const supportHandlers = [
  http.get('*/v1/support/organisations', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const query = new URL(request.url).searchParams
    const q = (query.get('q') ?? '').toLowerCase()
    const need = query.get('need')
    const city = query.get('city')
    const language = query.get('language')
    await delay(350)
    return HttpResponse.json(
      demoOrganisations().filter(
        (org) =>
          (!q || `${org.name.am} ${org.name.en}`.toLowerCase().includes(q)) &&
          (!need || org.needs.includes(need as Need)) &&
          (!city || org.city === city) &&
          (!language || org.languages.includes(language as 'am' | 'en' | 'om' | 'ti')),
      ),
    )
  }),

  http.get('*/v1/support/organisations/:id', async ({ request, params }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const org = demoOrganisations().find((item) => item.id === params.id)
    await delay(200)
    return org ? HttpResponse.json(org) : fail(404, 'not_found')
  }),

  http.post('*/v1/support/triage', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const answers = (await request.json()) as TriageAnswers
    if (!answers.incident || !answers.need) return fail(400, 'invalid_input')
    await delay(500)
    return HttpResponse.json(triage(answers))
  }),
]
