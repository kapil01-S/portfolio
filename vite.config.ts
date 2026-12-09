import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { routeApiRequest, type RuntimeEnv } from './server/apiRouter.ts'

function attachPortfolioApiMiddleware(
  middlewares: Connect.Server,
  getEnv: () => RuntimeEnv
) {
  middlewares.use(async (req, res, next) => {
    try {
      const handled = await routeApiRequest(req, res, getEnv(), true)
      if (!handled) {
        next()
      }
    } catch (error) {
      next(error)
    }
  })
}

function portfolioApiPlugin(): Plugin {
  let env: RuntimeEnv = {}

  return {
    name: 'portfolio-api-middleware',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, '') as RuntimeEnv
    },
    configureServer(server) {
      attachPortfolioApiMiddleware(server.middlewares, () => env)
    },
    configurePreviewServer(server) {
      attachPortfolioApiMiddleware(server.middlewares, () => env)
    },
  }
}

export default defineConfig({
  plugins: [react(), portfolioApiPlugin()],
})
