import { createReadStream, existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, join, resolve, sep } from 'node:path'
import { routeApiRequest, type RuntimeEnv } from './apiRouter.ts'
import {
  applySecurityHeaders,
  getAllowedOrigins,
  sendJson,
} from './httpSecurity.ts'
import { closeMessageStores } from './messageStore.ts'

async function loadDotEnv(): Promise<void> {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) return

  const raw = await readFile(envPath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '')
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

const DOCUMENT_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ')

async function main() {
  await loadDotEnv()

  const port = Number(process.env.PORT || 3001)
  const host = process.env.HOST || '0.0.0.0'
  const distDir = resolve(process.cwd(), 'dist')
  const isDev = process.env.NODE_ENV !== 'production'

  const env: RuntimeEnv = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL || 'kapilsigdel121@gmail.com',
    ADMIN_SECRET: process.env.ADMIN_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
    TRUST_PROXY: process.env.TRUST_PROXY,
  }

  if (env.ADMIN_SECRET && env.ADMIN_SECRET.trim().length < 12) {
    console.warn(
      'Security warning: ADMIN_SECRET is shorter than 12 characters. Consider using a stronger passphrase.'
    )
  }

  const allowedOrigins = getAllowedOrigins(env.ALLOWED_ORIGINS)

  const server = createServer(
    async (req: IncomingMessage, res: ServerResponse) => {
      const handled = await routeApiRequest(req, res, env, isDev)
      if (handled) return

      applySecurityHeaders(req, res, {
        isApi: false,
        allowedOrigins,
        allowLocalhost: isDev,
      })

      const url = new URL(req.url || '/', `http://localhost:${port}`)

      if (existsSync(distDir)) {
        const safePath = url.pathname === '/' ? '/index.html' : url.pathname
        const filePath = resolve(distDir, `.${safePath}`)
        if (
          (filePath === distDir || filePath.startsWith(distDir + sep)) &&
          existsSync(filePath)
        ) {
          const ext = extname(filePath)
          res.statusCode = 200
          res.setHeader(
            'Content-Type',
            MIME_TYPES[ext] || 'application/octet-stream'
          )
          if (ext === '.html') {
            res.setHeader('Content-Security-Policy', DOCUMENT_CSP)
          }
          createReadStream(filePath).pipe(res)
          return
        }

        const fallback = join(distDir, 'index.html')
        if (existsSync(fallback)) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Content-Security-Policy', DOCUMENT_CSP)
          createReadStream(fallback).pipe(res)
          return
        }
      }

      if (url.pathname === '/' && !existsSync(distDir)) {
        sendJson(res, 200, { ok: true, service: 'kapil-portfolio-api' })
        return
      }

      sendJson(res, 404, { error: 'Not found' })
    }
  )

  server.listen(port, host, () => {
    console.log(`Portfolio backend running at http://${host}:${port}`)
  })

  let shuttingDown = false
  const shutdown = () => {
    if (shuttingDown) return
    shuttingDown = true
    server.close(() => {
      void closeMessageStores().finally(() => {
        process.exit(0)
      })
    })
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
