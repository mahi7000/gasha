import { http, HttpResponse } from 'msw'
import { aiHandlers } from '@/features/aiCheck/mocks'
import { authHandlers } from '@/features/auth/mocks'
import { dimtsachinHandlers } from '@/features/dimtsachin/mocks'
import { educationHandlers } from '@/features/education/mocks'
import { evidenceHandlers } from '@/features/evidence/mocks'
import { homeHandlers } from '@/features/home/mocks'
import { notificationHandlers } from '@/features/notifications/mocks'
import { protectionHandlers } from '@/features/protection/mocks'
import { reportHandlers } from '@/features/reports/mocks'
import { settingsHandlers } from '@/features/settings/mocks'
import { supportHandlers } from '@/features/support/mocks'

/**
 * Every mock endpoint. Each feature owns its handlers in features/<name>/mocks.ts
 * and is added here, so the mock API mirrors the module layout of the real one.
 */
export const handlers = [
  // Lets the app confirm the mock server is really answering (see main.tsx).
  http.get('*/v1/_mock', () => HttpResponse.json({ ok: true })),
  ...authHandlers,
  ...homeHandlers,
  ...protectionHandlers,
  ...aiHandlers,
  ...reportHandlers,
  ...evidenceHandlers,
  ...supportHandlers,
  ...educationHandlers,
  ...settingsHandlers,
  ...dimtsachinHandlers,
  ...notificationHandlers,
]
