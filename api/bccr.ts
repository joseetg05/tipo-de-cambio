const INDICATOR_CODE = '318'
const BCCR_SERIES_URL =
  'https://apim.bccr.fi.cr/SDDE/api/Bccr.GE.SDDE.Publico.Indicadores.API/indicadoresEconomicos/318/series'
const REQUEST_TIMEOUT_MS = 8_000

type UpstreamErrorStatus = 502 | 503

export class ExchangeRateError extends Error {
  constructor(
    readonly statusCode: UpstreamErrorStatus,
    message: string,
  ) {
    super(message)
    this.name = 'ExchangeRateError'
  }
}

export interface ExchangeRate {
  baseCurrency: 'USD'
  quoteCurrency: 'CRC'
  indicator: 'venta'
  rate: number
  effectiveDate: string
  fetchedAt: string
  stale: boolean
}

interface BccrSeriesPoint {
  fecha: string
  valorDatoPorPeriodo: number
}

export interface ExchangeRateDependencies {
  token: string | undefined
  fetcher?: typeof fetch
  clock?: () => Date
}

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

function costaRicaDate(date: Date, separator = '/'): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Costa_Rica',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))

  return `${values.year}${separator}${values.month}${separator}${values.day}`
}

function parseBccrResponse(payload: unknown): BccrSeriesPoint {
  if (!isRecord(payload) || payload.estado !== true || !Array.isArray(payload.datos)) {
    throw new ExchangeRateError(502, 'Invalid BCCR response')
  }

  const indicator = payload.datos.find(
    (item): item is Record<string, unknown> =>
      isRecord(item) && String(item.codigoIndicador) === INDICATOR_CODE,
  )

  if (!indicator || !Array.isArray(indicator.series) || indicator.series.length === 0) {
    throw new ExchangeRateError(502, 'BCCR response has no indicator series')
  }

  const points = indicator.series.map((item): BccrSeriesPoint => {
    if (
      !isRecord(item) ||
      !isISODate(item.fecha) ||
      typeof item.valorDatoPorPeriodo !== 'number' ||
      !Number.isFinite(item.valorDatoPorPeriodo) ||
      item.valorDatoPorPeriodo <= 0
    ) {
      throw new ExchangeRateError(502, 'BCCR response contains invalid rate data')
    }

    return {
      fecha: item.fecha,
      valorDatoPorPeriodo: item.valorDatoPorPeriodo,
    }
  })

  return points.sort((left, right) => left.fecha.localeCompare(right.fecha)).at(-1)!
}

export async function fetchExchangeRate({
  token,
  fetcher = fetch,
  clock = () => new Date(),
}: ExchangeRateDependencies): Promise<ExchangeRate> {
  const privateToken = token?.trim()
  if (!privateToken) {
    throw new ExchangeRateError(503, 'BCCR credentials are not configured')
  }

  const now = clock()
  const date = costaRicaDate(now)
  const effectiveDateCutoff = costaRicaDate(now, '-')
  const url = new URL(BCCR_SERIES_URL)
  url.searchParams.set('fechaInicio', date)
  url.searchParams.set('fechaFin', date)
  url.searchParams.set('idioma', 'es')

  let response: Response
  try {
    response = await fetcher(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${privateToken}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new ExchangeRateError(502, 'BCCR request failed')
  }

  if (!response.ok) {
    throw new ExchangeRateError(502, 'BCCR returned an unsuccessful status')
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ExchangeRateError(502, 'BCCR response is not valid JSON')
  }

  const point = parseBccrResponse(payload)

  return {
    baseCurrency: 'USD',
    quoteCurrency: 'CRC',
    indicator: 'venta',
    rate: point.valorDatoPorPeriodo,
    effectiveDate: point.fecha,
    fetchedAt: now.toISOString(),
    stale: point.fecha < effectiveDateCutoff,
  }
}
