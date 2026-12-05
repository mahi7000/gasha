import { storage } from './storage'

/** OWASP 2023 guidance for PBKDF2-HMAC-SHA256 is 600k; the plan sets a 310k floor. */
export const PBKDF2_ITERATIONS = 310_000

export interface PinRecord {
  hash: string
  salt: string
  iterations: number
}

const encoder = new TextEncoder()

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function derive(
  pin: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<Uint8Array> {
  const material = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    256,
  )
  return new Uint8Array(bits)
}

/** Only the hash and salt are ever stored, never the PIN itself. */
export async function hashPin(pin: string): Promise<PinRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(pin, salt, PBKDF2_ITERATIONS)
  return { hash: toBase64(hash), salt: toBase64(salt), iterations: PBKDF2_ITERATIONS }
}

/** Compares in constant time so timing does not leak how many digits matched. */
export async function verifyPin(pin: string, record: PinRecord): Promise<boolean> {
  const candidate = await derive(pin, fromBase64(record.salt), record.iterations)
  const expected = fromBase64(record.hash)
  if (candidate.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < candidate.length; i++) diff |= (candidate[i] ?? 0) ^ (expected[i] ?? 0)
  return diff === 0
}

export interface Encrypted {
  iv: string
  data: string
}

/** AES-GCM with a fresh random 96-bit IV per message. */
export async function encrypt(plain: string, key: CryptoKey): Promise<Encrypted> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(plain))
  return { iv: toBase64(iv), data: toBase64(new Uint8Array(cipher)) }
}

export async function decrypt(payload: Encrypted, key: CryptoKey): Promise<string> {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(payload.iv) },
    key,
    fromBase64(payload.data),
  )
  return new TextDecoder().decode(plain)
}

const DEVICE_KEY = 'device-key'

/**
 * One non-extractable AES key per device, kept in IndexedDB as a CryptoKey
 * object, so script can use it but cannot read the raw key bytes.
 */
export async function getDeviceKey(): Promise<CryptoKey> {
  const existing = await storage.get<CryptoKey>('meta', DEVICE_KEY)
  if (existing) return existing
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ])
  await storage.set('meta', DEVICE_KEY, key)
  return key
}
