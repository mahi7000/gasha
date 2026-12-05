export interface EmergencyService {
  id: 'police' | 'ambulance' | 'fire'
  number: string
}

/**
 * Ethiopian emergency numbers. These came from a public summary and have NOT
 * been verified with partner organisations yet: confirm every number before
 * public launch (plan 1.11.3). The Support API will replace this list later.
 */
export const EMERGENCY_NUMBERS_VERIFIED = false

export const EMERGENCY_SERVICES: readonly EmergencyService[] = [
  { id: 'police', number: '991' },
  { id: 'ambulance', number: '907' },
  { id: 'fire', number: '939' },
]
