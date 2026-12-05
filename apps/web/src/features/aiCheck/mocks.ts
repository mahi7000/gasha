import { delay, http, HttpResponse } from 'msw'
import { fail, userFromAuth } from '@/mocks/helpers'
import { mockData } from '@/mocks/store'
import { AI_TEXT_LIMIT } from '@/config/limits'
import { classifyText, OCR_SAMPLES } from './classifier'

const HOUR_MS = 60 * 60 * 1000
const HOURLY_LIMIT = 30

/** 30 analyses an hour per person (FR-AI-13). Returns false once the limit is used up. */
function takeAnalysisSlot(userId: string): boolean {
  const store = mockData(userId)
  const now = Date.now()
  const recent = store.get<number[]>('ai.calls', []).filter((time) => now - time < HOUR_MS)
  if (recent.length >= HOURLY_LIMIT) return false
  store.set('ai.calls', [...recent, now])
  return true
}

export const aiHandlers = [
  http.post('*/v1/ai/classify', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const { text } = (await request.json()) as { text?: unknown }
    if (typeof text !== 'string' || text.trim().length === 0 || text.length > AI_TEXT_LIMIT) {
      return fail(400, 'invalid_input')
    }
    if (!takeAnalysisSlot(user.id)) return fail(429, 'rate_limited')
    await delay(1800)
    return HttpResponse.json(classifyText(text))
  }),

  http.post('*/v1/ai/ocr', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    const image = await request.blob()
    if (image.size === 0 || !image.type.startsWith('image/')) return fail(400, 'invalid_input')
    await delay(1200)
    // A real service reads the picture. The demo cannot, so it hands back a sample message.
    return HttpResponse.json({
      text: OCR_SAMPLES[image.size % OCR_SAMPLES.length],
      confidence: 0.82,
    })
  }),

  http.post('*/v1/ai/feedback', async ({ request }) => {
    const user = userFromAuth(request)
    if (!user) return fail(401, 'unauthenticated')
    await delay(200)
    return HttpResponse.json({ ok: true })
  }),
]
