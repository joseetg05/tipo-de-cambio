import type { ExchangeRateQuote } from '../types/exchangeRate'

const ENDPOINT = '/api/exchange-rate'
const INVALID_RESPONSE_MESSAGE = 'El servicio devolvió una tasa de cambio inválida.'
const UNAVAILABLE_MESSAGE = 'No se pudo consultar el tipo de cambio. Intenta de nuevo.'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isISODate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}

function isISODateTime(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  )
}

function parseQuote(payload: unknown): ExchangeRateQuote {
  if (
    !isRecord(payload) ||
    payload.baseCurrency !== 'USD' ||
    payload.quoteCurrency !== 'CRC' ||
    payload.indicator !== 'venta' ||
    typeof payload.rate !== 'number' ||
    !Number.isFinite(payload.rate) ||
    payload.rate <= 0 ||
    !isISODate(payload.effectiveDate) ||
    typeof payload.stale !== 'boolean' ||
    (payload.fetchedAt !== undefined && !isISODateTime(payload.fetchedAt))
  ) {
    throw new Error(INVALID_RESPONSE_MESSAGE)
  }

  return {
    baseCurrency: 'USD',
    quoteCurrency: 'CRC',
    indicator: 'venta',
    rate: payload.rate,
    effectiveDate: payload.effectiveDate,
    ...(payload.fetchedAt === undefined ? {} : { fetchedAt: payload.fetchedAt }),
    stale: payload.stale,
  }
}

export async function getExchangeRate(signal?: AbortSignal): Promise<ExchangeRateQuote> {
  let response: Response

  try {
    response = await fetch(ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch {
    throw new Error(UNAVAILABLE_MESSAGE)
  }

  if (!response.ok) {
    throw new Error(UNAVAILABLE_MESSAGE)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error(INVALID_RESPONSE_MESSAGE)
  }

  return parseQuote(payload)
}
