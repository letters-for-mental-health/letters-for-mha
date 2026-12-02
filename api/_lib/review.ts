// Helpers for /api/review (passcode gate). No relative imports: scripts/review.test.mjs loads this directly.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const COOKIE = 'lmha_review'
export const SESSION_MS = 12 * 3_600_000

const digest = (s: string) => createHash('sha256').update(s).digest()

/** Constant-time string compare (hashing first hides length). */
export const safeEqual = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))

const mac = (secret: string, payload: string) => createHmac('sha256', secret).update(payload).digest('base64url')

/** Cookie value "<expiryMs>.<hmac>". */
export function signSession(secret: string, now = Date.now()): string {
  const exp = String(now + SESSION_MS)
  return `${exp}.${mac(secret, exp)}`
}

export function verifySession(secret: string, token: string | null | undefined, now = Date.now()): boolean {
  const [exp, sig] = (token ?? '').split('.')
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false
  return safeEqual(sig, mac(secret, exp))
}

export function readCookie(header: string | null, name: string): string | null {
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return null
}

/** Per-IP backoff: 3 free misses, then 30s doubling up to 1 hour. */
export const lockSeconds = (fails: number) => (fails < 3 ? 0 : Math.min(30 * 2 ** (fails - 3), 3600))

/** Stable, non-reversible id for an IP, so no raw IPs are stored. */
export const ipHash = (secret: string, ip: string) => mac(secret, `ip:${ip}`)
