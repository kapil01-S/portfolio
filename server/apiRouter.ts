import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  handleAssistantRequest,
  type AssistantRequest,
} from './assistantService.ts'
import {
  handleContactRequest,
  handleInboxRequest,
  type ContactEnvConfig,
  type ContactPayload,
} from './contactService.ts'
import {
  applySecurityHeaders,
  checkRateLimit,
  clearFailedAuth,
  getAdminSecretHeader,
  getAllowedOrigins,
  getClientIp,
  InvalidJsonError,
  isAuthLocked,
  PayloadTooLargeError,
  readJsonBodyWithLimit,
  recordFailedAuth,
  sendJson,
} from './httpSecurity.ts'

export interface RuntimeEnv {
  GEMINI_API_KEY?: string
  RESEND_API_KEY?: string
  RESEND_FROM_EMAIL?: string
  WEB3FORMS_ACCESS_KEY?: string
  CONTACT_TO_EMAIL?: string
  ADMIN_SECRET?: string
  DATABASE_URL?: string
  ALLOWED_ORIGINS?: string
  TRUST_PROXY?: string
}

async function parseRequestBody<T>(
  req: IncomingMessage & { body?: T },
  res: ServerResponse
): Promise<T | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }
  try {
    return await readJsonBodyWithLimit<T>(req, 32_768)
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      sendJson(res, 413, { error: error.message })
      return null
    }
    if (error instanceof InvalidJsonError) {
      sendJson(res, 400, { error: error.message })
      return null
    }
    sendJson(res, 400, { error: 'Unable to parse request body.' })
    return null
  }
}

export async function routeApiRequest(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
  env: RuntimeEnv,
  allowLocalhost: boolean
): Promise<boolean> {
  const urlObj = new URL(req.url || '/', 'http://localhost')
  const reqPath = urlObj.pathname

  if (!reqPath.startsWith('/api/')) {
    return false
  }

  const allowedOrigins = getAllowedOrigins(env.ALLOWED_ORIGINS)
  const originOk = applySecurityHeaders(req, res, {
    isApi: true,
    allowedOrigins,
    allowLocalhost,
  })

  if (!originOk) {
    sendJson(res, 403, { error: 'Origin not allowed.' })
    return true
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return true
  }

  const trustProxy = env.TRUST_PROXY === 'true' || env.TRUST_PROXY === '1'
  const ip = getClientIp(req, trustProxy)

  if (reqPath === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, status: 'healthy' })
    return true
  }

  if (reqPath === '/api/assistant') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' })
      return true
    }

    const rate = checkRateLimit('assistant', ip, 20, 10 * 60 * 1000)
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec))
      sendJson(res, 429, {
        error: 'Too many AI requests. Please wait a few minutes and try again.',
      })
      return true
    }

    const body = await parseRequestBody<AssistantRequest>(
      req as IncomingMessage & { body?: AssistantRequest },
      res
    )
    if (!body) return true

    const result = await handleAssistantRequest(body, env.GEMINI_API_KEY || '')
    sendJson(res, result.status, result.body)
    return true
  }

  if (reqPath === '/api/contact') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' })
      return true
    }

    const rate = checkRateLimit('contact', ip, 5, 15 * 60 * 1000)
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec))
      sendJson(res, 429, {
        error: 'Too many contact submissions. Please wait 15 minutes or email directly.',
      })
      return true
    }

    const body = await parseRequestBody<ContactPayload>(
      req as IncomingMessage & { body?: ContactPayload },
      res
    )
    if (!body) return true

    const config: ContactEnvConfig = {
      geminiApiKey: env.GEMINI_API_KEY,
      resendApiKey: env.RESEND_API_KEY,
      resendFromEmail: env.RESEND_FROM_EMAIL,
      web3FormsKey: env.WEB3FORMS_ACCESS_KEY,
      toEmail: env.CONTACT_TO_EMAIL || 'kapilsigdel121@gmail.com',
      adminSecret: env.ADMIN_SECRET,
      databaseUrl: env.DATABASE_URL,
    }
    const result = await handleContactRequest(body, config)
    sendJson(res, result.status, result.body)
    return true
  }

  if (reqPath === '/api/messages' || reqPath.startsWith('/api/messages/')) {
    const lock = isAuthLocked(ip)
    if (lock.locked) {
      res.setHeader('Retry-After', String(lock.retryAfterSec))
      sendJson(res, 429, {
        error: 'Too many failed passphrase attempts. Please try again later.',
      })
      return true
    }

    const rate = checkRateLimit('inbox', ip, 30, 15 * 60 * 1000)
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec))
      sendJson(res, 429, { error: 'Rate limit exceeded.' })
      return true
    }

    const providedSecret = getAdminSecretHeader(req)
    const result = await handleInboxRequest({
      method: req.method || 'GET',
      path: reqPath,
      providedSecret,
      configuredSecret: env.ADMIN_SECRET,
      databaseUrl: env.DATABASE_URL,
    })

    if (result.status === 401) {
      recordFailedAuth(ip)
    } else if (result.status === 200) {
      clearFailedAuth(ip)
    }

    sendJson(res, result.status, result.body)
    return true
  }

  sendJson(res, 404, { error: 'API endpoint not found.' })
  return true
}
