import { delay, http, HttpResponse } from 'msw'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { ALL_ITEM_IDS, CHECKUP_ITEMS, PLATFORMS, TOPICS } from './catalog'
import type { ItemId, TopicId } from './catalog'
import { assessLink, InvalidLinkError } from './linkRules'
import type { Checkup } from './schemas'

const COLLECTION = 'checkup.done'

/** Score and next step from finished items. On the real server this is SQL, not client code. */
export function checkupSummary(done: string[]): Checkup {
  const valid = done.filter((id): id is ItemId => (ALL_ITEM_IDS as readonly string[]).includes(id))
  const finished = new Set<string>(valid)
  let nextItemId: string | null = null
  search: for (const topic of TOPICS) {
    for (const platform of PLATFORMS) {
      const id = `${platform}.${topic}`
      if ((CHECKUP_ITEMS[platform] as readonly TopicId[]).includes(topic) && !finished.has(id)) {
        nextItemId = id
        break search
      }
    }
  }
  return {
    done: valid,
    total: ALL_ITEM_IDS.length,
    score: Math.round((valid.length / ALL_ITEM_IDS.length) * 100),
    nextItemId,
  }
}

export const readCheckup = (userId: string) =>
  checkupSummary(mockData(userId).get<string[]>(COLLECTION, []))

export const protectionHandlers = [
  http.get('*/v1/checkup', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(300)
    return HttpResponse.json(readCheckup(user.id))
  }),

  http.put('*/v1/checkup/:itemId', async ({ request, params }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const itemId = decodeURIComponent(String(params.itemId))
    if (!(ALL_ITEM_IDS as readonly string[]).includes(itemId)) return fail(404, 'not_found')
    const { done } = (await request.json()) as { done?: boolean }
    const store = mockData(user.id)
    const current = new Set(store.get<string[]>(COLLECTION, []))
    if (done) current.add(itemId)
    else current.delete(itemId)
    store.set(COLLECTION, [...current])
    await delay(200)
    return HttpResponse.json(readCheckup(user.id))
  }),

  http.post('*/v1/ai/check-link', async ({ request }) => {
    if (!userFromAuth(request)) return fail(401, 'unauthenticated')
    const { url } = (await request.json()) as { url?: string }
    await delay(700)
    try {
      return HttpResponse.json(assessLink(url ?? ''))
    } catch (error) {
      if (error instanceof InvalidLinkError) return fail(400, 'invalid_url')
      throw error
    }
  }),
]
