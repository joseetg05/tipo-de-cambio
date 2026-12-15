import type { VercelRequest, VercelResponse } from './vercel-types.ts'
import { ExchangeRateError, fetchExchangeRate } from './bccr.js'

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
): Promise<void> {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    response.status(405).json({ error: 'method_not_allowed' })
    return
  }

  try {
    const exchangeRate = await fetchExchangeRate({
      token: process.env.BCCR_API_TOKEN,
    })
    response.status(200).json(exchangeRate)
  } catch (error) {
    const statusCode = error instanceof ExchangeRateError ? error.statusCode : 502
    response.status(statusCode).json({ error: 'exchange_rate_unavailable' })
  }
}
