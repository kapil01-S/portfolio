import type { IncomingMessage, ServerResponse } from 'node:http'

const DEFAULT_ALLOWED_ORIGINS = [
  'https://kapilsigdel.com.np',
  'https://www.kapilsigdel.com.np',
]

interface RateLimitBucket {
  count: number
  resetAt: number
}

const rateBuckets = new Map<string, RateLimitBucket>()
const failedAuthBuckets = new Map<string, RateLimitBucket>()

export class PayloadTooLargeError extends Error {
  constructor() {
    super('Request body too large.')
  }
}

export class InvalidJsonError extends Error {
  constructor() {
    super('Invalid JSON request body.')
  }
}

export function getClientIp(req: IncomingMessage, trustProxy = false): string {
  if (trustProxy) {
    const forwarded = req.headers['x-forwarded-for']
    const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
    if (raw) {
      const first = raw.split(',')[0]?.trim()
      if (first) return first
    }
  }
  return req.socket?.remoteAddress || 'unknown'
}

function pruneExpiredBuckets(store: Map<string, RateLimitBucket>, now: number) {
  if (store.size < 500) return
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) {
      store.delete(key)
    }
  }
}

export function checkRateLimit(
  scope: string,
  ip: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  pruneExpiredBuckets(rateBuckets, now)

  const key = `${scope}:${ip}`
  const existing = rateBuckets.get(key)

  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSec: 0 }
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  existing.count += 1
  return { allowed: true, retryAfterSec: 0 }
}

export function isAuthLocked(ip: string): {
  locked: boolean
  retryAfterSec: number
} {
  const now = Date.now()
  const bucket = failedAuthBuckets.get(ip)
  if (!bucket || bucket.resetAt <= now) {
    if (bucket) failedAuthBuckets.delete(ip)
    return { locked: false, retryAfterSec: 0 }
  }

  if (bucket.count >= 5) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }

  return { locked: false, retryAfterSec: 0 }
}

export function recordFailedAuth(ip: string): void {
  const now = Date.now()
  pruneExpiredBuckets(failedAuthBuckets, now)
  const windowMs = 15 * 60 * 1000
  const existing = failedAuthBuckets.get(ip)

  if (!existing || existing.resetAt <= now) {
    failedAuthBuckets.set(ip, { count: 1, resetAt: now + windowMs })
    return
  }

  existing.count += 1
}

export function clearFailedAuth(ip: string): void {
  failedAuthBuckets.delete(ip)
}

export async function readJsonBodyWithLimit<T>(
  req: IncomingMessage,
  maxBytes = 32_768
): Promise<T> {
  const contentLength = Number(req.headers['content-length'] || 0)
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new PayloadTooLargeError()
  }

  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    totalBytes += buf.length
    if (totalBytes > maxBytes) {
      throw new PayloadTooLargeError()
    }
    chunks.push(buf)
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {} as T

  try {
    return JSON.parse(raw) as T
  } catch {
    throw new InvalidJsonError()
  }
}

export function getAllowedOrigins(envAllowedOrigins?: string): Set<string> {
  const origins = new Set<string>(DEFAULT_ALLOWED_ORIGINS)
  if (envAllowedOrigins) {
    for (const origin of envAllowedOrigins.split(',')) {
      const trimmed = origin.trim().replace(/\/+$/, '')
      if (trimmed) origins.add(trimmed)
    }
  }
  return origins
}

export function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: Set<string>,
  allowLocalhost: boolean
): boolean {
  if (!origin) return true
  if (allowedOrigins.has(origin)) return true
  if (
    allowLocalhost &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return true
  }
  return false
}

export function applySecurityHeaders(
  req: IncomingMessage,
  res: ServerResponse,
  options: {
    isApi: boolean
    allowedOrigins: Set<string>
    allowLocalhost: boolean
  }
): boolean {
  const originHeader = req.headers.origin
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader

  if (origin) {
    if (!isOriginAllowed(origin, options.allowedOrigins, options.allowLocalhost)) {
      return false
    }
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, x-admin-secret'
    )
    res.setHeader('Access-Control-Max-Age', '86400')
  }

  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  )

  if (options.isApi) {
    res.setHeader('Cache-Control', 'no-store')
  }

  return true
}

export function getAdminSecretHeader(req: IncomingMessage): string | undefined {
  const header = req.headers['x-admin-secret']
  const value = Array.isArray(header) ? header[0] : header
  return value?.trim() || undefined
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown
): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}
