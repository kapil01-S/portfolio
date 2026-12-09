import type { IncomingMessage, ServerResponse } from 'node:http'
import { routeApiRequest } from '../server/apiRouter.ts'

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  await routeApiRequest(
    req,
    res,
    {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
      WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY,
      CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
      ADMIN_SECRET: process.env.ADMIN_SECRET,
      DATABASE_URL: process.env.DATABASE_URL,
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
    },
    process.env.NODE_ENV !== 'production'
  )
}
