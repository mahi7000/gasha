import { useState } from 'react'
import { ApiError } from '@/lib/api/client'
import { useCountdown } from '@/hooks/useCountdown'
import { useSessionStore } from '@/store/session'

/**
 * Voting, signing and starting a campaign need a verified phone, and voting and signing also
 * wait out a new account's cool-down (FR-DIM-14). The server checks again; this just lets
 * the screen explain instead of failing.
 */
export function usePhoneGate() {
  const user = useSessionStore((state) => state.user)
  const cooldownEnds = user?.cooldownUntil ? new Date(user.cooldownUntil).getTime() : 0
  return { verified: Boolean(user?.phoneVerified), cooldownSeconds: useCountdown(cooldownEnds) }
}

/** Wraps an action so that, if the person is not allowed yet, a sheet explains why. */
export function useGatedAction(action: () => void, { cooldown = true } = {}) {
  const gate = usePhoneGate()
  const [open, setOpen] = useState(false)
  const blocked = !gate.verified || (cooldown && gate.cooldownSeconds > 0)
  return {
    run: () => (blocked ? setOpen(true) : action()),
    /** For when the server says no even though the screen thought yes. */
    openGate: () => setOpen(true),
    gateProps: { open, onClose: () => setOpen(false) },
  }
}

/** True when the server refused because the phone is not verified or the account is still waiting. */
export const isGateError = (error: unknown) =>
  error instanceof ApiError && ['phone_not_verified', 'cooldown'].includes(error.code)
