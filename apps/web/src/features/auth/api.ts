import { z } from 'zod'
import { api } from '@/lib/api/client'
import type { User } from '@/store/session'
import type { AuthChannel } from '@/store/authFlow'
import { okResponse, otpRequestResponse, userSchema, verifyResponse } from './schemas'

export const authApi = {
  requestOtp: (channel: AuthChannel, identifier: string) =>
    api('/auth/otp/request', {
      method: 'POST',
      body: { channel, identifier },
      schema: otpRequestResponse,
      auth: false,
    }),

  verifyOtp: (channel: AuthChannel, identifier: string, code: string, ageConfirmed: boolean) =>
    api('/auth/otp/verify', {
      method: 'POST',
      body: { channel, identifier, code, ageConfirmed },
      schema: verifyResponse,
      auth: false,
    }),

  /** For accounts that signed up with email: prove a phone number, so voting is allowed. */
  requestPhoneVerification: (phone: string) =>
    api('/auth/phone/request', { method: 'POST', body: { phone }, schema: otpRequestResponse }),

  verifyPhone: (phone: string, code: string) =>
    api('/auth/phone/verify', { method: 'POST', body: { phone, code }, schema: userSchema }),

  logout: () => api('/auth/logout', { method: 'POST', schema: z.unknown(), auth: false }),

  updateProfile: (patch: Partial<Pick<User, 'alias' | 'avatarKey' | 'language' | 'aiConsent'>>) =>
    api('/me', { method: 'PATCH', body: patch, schema: userSchema }),
}

export { okResponse }
