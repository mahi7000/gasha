/**
 * Per-user data for the mock API (reports, checkup progress, lesson progress...).
 * It stands in for the server's database, so it lives in localStorage and survives
 * sign-out, just as real server data would. It is NOT how the real app stores
 * anything: private report content is encrypted on the device, and real data is
 * kept by the Node API in Phase 3.
 */
const keyFor = (userId: string) => `gasha.mock.data.${userId}`

function readAll(userId: string): Record<string, unknown> {
  try {
    const raw = window.localStorage.getItem(keyFor(userId))
    if (raw) return JSON.parse(raw) as Record<string, unknown>
  } catch {
    // fall through to empty data
  }
  return {}
}

export function mockData(userId: string) {
  return {
    get<T>(collection: string, fallback: T): T {
      const value = readAll(userId)[collection]
      return value === undefined ? fallback : (value as T)
    },
    set(collection: string, value: unknown): void {
      try {
        window.localStorage.setItem(
          keyFor(userId),
          JSON.stringify({ ...readAll(userId), [collection]: value }),
        )
      } catch {
        // storage full or blocked: the mock simply does not persist
      }
    },
  }
}

/** Short random id for mock records. */
export const mockId = () => crypto.randomUUID().slice(0, 8)
