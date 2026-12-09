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
      ADMIN_SECRET: process.env.ADMIN_SECRET,
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
    },
    process.env.NODE_ENV !== 'production'
  )
}
