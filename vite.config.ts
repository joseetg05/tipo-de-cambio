import type { ServerResponse } from 'node:http'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import handler from './api/exchange-rate.ts'
import type { VercelRequest, VercelResponse } from './api/vercel-types.ts'

function createVercelResponse(response: ServerResponse): VercelResponse {
  const adapter = {
    setHeader: response.setHeader.bind(response),
    status(code: number) {
      response.statusCode = code
      return adapter
    },
    json(body: unknown) {
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.end(JSON.stringify(body))
      return adapter
    },
  }

  return adapter as unknown as VercelResponse
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (!process.env.BCCR_API_TOKEN && env.BCCR_API_TOKEN) {
    process.env.BCCR_API_TOKEN = env.BCCR_API_TOKEN
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'local-exchange-rate-api',
        configureServer(server) {
          server.middlewares.use('/api/exchange-rate', (request, response, next) => {
            void handler(
              request as VercelRequest,
              createVercelResponse(response as ServerResponse),
            ).catch(next)
          })
        },
      },
    ],
  }
})
