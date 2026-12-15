import assert from 'node:assert/strict'
import test from 'node:test'
import handler from '../api/exchange-rate.ts'
import { ExchangeRateError, fetchExchangeRate } from '../api/bccr.ts'
import type { VercelRequest, VercelResponse } from '../api/vercel-types.ts'

const TOKEN = 'test-secret-token'
const FIXED_NOW = new Date('2026-12-15T05:30:00.000Z')

function validBccrPayload() {
  return {
    estado: true,
    mensaje: 'Consulta exitosa',
    datos: [
      {
        codigoIndicador: '318',
        nombreIndicador: 'Tipo cambio venta',
        series: [
          {
            fecha: '2026-12-14',
            valorDatoPorPeriodo: 445.67,
          },
        ],
      },
    ],
  }
}

function currentCostaRicaDate(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Costa_Rica',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))

  return `${values.year}-${values.month}-${values.day}`
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function mockHttpResponse() {
  const recorder = {
    statusCode: 0,
    body: undefined as unknown,
    headers: new Map<string, string>(),
    setHeader(name: string, value: string) {
      this.headers.set(name.toLowerCase(), value)
      return this
    },
    status(code: number) {
      this.statusCode = code
      return this
    },
    json(body: unknown) {
      this.body = body
      return this
    },
  }

  return recorder as unknown as VercelResponse & typeof recorder
}

function mockRequest(method: string): VercelRequest {
  return { method } as unknown as VercelRequest
}

async function withToken<T>(token: string | undefined, callback: () => Promise<T>): Promise<T> {
  const originalToken = process.env.BCCR_API_TOKEN
  if (token === undefined) {
    delete process.env.BCCR_API_TOKEN
  } else {
    process.env.BCCR_API_TOKEN = token
  }

  try {
    return await callback()
  } finally {
    if (originalToken === undefined) {
      delete process.env.BCCR_API_TOKEN
    } else {
      process.env.BCCR_API_TOKEN = originalToken
    }
  }
}

test('consulta el indicador 318 con el contrato SDDE y normaliza la respuesta', async () => {
  let requestedUrl: URL | undefined
  let authorization: string | null = null
  let accept: string | null = null

  const result = await fetchExchangeRate({
    token: TOKEN,
    clock: () => new Date(FIXED_NOW),
    fetcher: async (input, init) => {
      requestedUrl = new URL(input.toString())
      const headers = new Headers(init?.headers)
      authorization = headers.get('Authorization')
      accept = headers.get('Accept')
      return jsonResponse(validBccrPayload())
    },
  })

  assert.equal(requestedUrl?.pathname, '/SDDE/api/Bccr.GE.SDDE.Publico.Indicadores.API/indicadoresEconomicos/318/series')
  assert.equal(requestedUrl?.searchParams.get('fechaInicio'), '2026/12/14')
  assert.equal(requestedUrl?.searchParams.get('fechaFin'), '2026/12/14')
  assert.equal(requestedUrl?.searchParams.get('idioma'), 'es')
  assert.equal(authorization, `Bearer ${TOKEN}`)
  assert.equal(accept, 'application/json')
  assert.deepEqual(result, {
    baseCurrency: 'USD',
    quoteCurrency: 'CRC',
    indicator: 'venta',
    rate: 445.67,
    effectiveDate: '2026-12-14',
    fetchedAt: FIXED_NOW.toISOString(),
    stale: false,
  })
})

test('marca como desactualizada una tasa con fecha efectiva anterior a la fecha de Costa Rica', async () => {
  const payload = validBccrPayload()
  payload.datos[0].series[0].fecha = '2026-12-13'

  const result = await fetchExchangeRate({
    token: TOKEN,
    clock: () => new Date(FIXED_NOW),
    fetcher: async () => jsonResponse(payload),
  })

  assert.equal(result.effectiveDate, '2026-12-13')
  assert.equal(result.stale, true)
})

test('rechaza la consulta si falta la credencial sin llamar al BCCR', async () => {
  let fetchCalled = false

  await assert.rejects(
    fetchExchangeRate({
      token: undefined,
      fetcher: async () => {
        fetchCalled = true
        return jsonResponse(validBccrPayload())
      },
    }),
    (error: unknown) => error instanceof ExchangeRateError && error.statusCode === 503,
  )

  assert.equal(fetchCalled, false)
})

test('convierte timeout y errores HTTP del BCCR en errores controlados', async () => {
  await assert.rejects(
    fetchExchangeRate({
      token: TOKEN,
      fetcher: async () => {
        throw new DOMException('request aborted', 'AbortError')
      },
    }),
    (error: unknown) => error instanceof ExchangeRateError && error.statusCode === 502,
  )

  await assert.rejects(
    fetchExchangeRate({
      token: TOKEN,
      fetcher: async () => jsonResponse({ error: 'upstream detail' }, 500),
    }),
    (error: unknown) => error instanceof ExchangeRateError && error.statusCode === 502,
  )
})

for (const [name, payload] of [
  ['estado fallido', { estado: false, datos: [] }],
  ['indicador incorrecto', { estado: true, datos: [{ codigoIndicador: '317', series: [] }] }],
  ['serie vacía', { estado: true, datos: [{ codigoIndicador: '318', series: [] }] }],
  [
    'fecha inválida',
    {
      estado: true,
      datos: [{ codigoIndicador: '318', series: [{ fecha: '2026-02-30', valorDatoPorPeriodo: 445.67 }] }],
    },
  ],
  [
    'tasa inválida',
    {
      estado: true,
      datos: [{ codigoIndicador: '318', series: [{ fecha: '2026-12-14', valorDatoPorPeriodo: 0 }] }],
    },
  ],
]) {
  test(`rechaza respuesta BCCR con ${name}`, async () => {
    await assert.rejects(
      fetchExchangeRate({
        token: TOKEN,
        fetcher: async () => jsonResponse(payload),
      }),
      (error: unknown) => error instanceof ExchangeRateError && error.statusCode === 502,
    )
  })
}

test('el endpoint rechaza métodos distintos de GET sin contactar al BCCR', async () => {
  const response = mockHttpResponse()

  await withToken(TOKEN, () => handler(mockRequest('POST'), response))

  assert.equal(response.statusCode, 405)
  assert.equal(response.headers.get('allow'), 'GET')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(response.body, { error: 'method_not_allowed' })
})

test('el endpoint responde con contrato normalizado y no expone el token', async () => {
  const effectiveDate = currentCostaRicaDate()
  const payload = validBccrPayload()
  payload.datos[0].series[0].fecha = effectiveDate
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => jsonResponse(payload)
  const response = mockHttpResponse()

  try {
    await withToken(TOKEN, () => handler(mockRequest('GET'), response))
  } finally {
    globalThis.fetch = originalFetch
  }

  assert.equal(response.statusCode, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = response.body as {
    baseCurrency: string
    quoteCurrency: string
    indicator: string
    rate: number
    effectiveDate: string
    fetchedAt: string
    stale: boolean
  }
  assert.deepEqual(response.body, {
    baseCurrency: 'USD',
    quoteCurrency: 'CRC',
    indicator: 'venta',
    rate: 445.67,
    effectiveDate,
    fetchedAt: body.fetchedAt,
    stale: false,
  })
  assert.match(body.fetchedAt, /^\d{4}-\d{2}-\d{2}T.+Z$/)
  assert.equal(JSON.stringify(response.body).includes(TOKEN), false)
})

test('el endpoint oculta la configuración ausente y errores del proveedor', async () => {
  const responseWithoutToken = mockHttpResponse()
  await withToken(undefined, () => handler(mockRequest('GET'), responseWithoutToken))

  assert.equal(responseWithoutToken.statusCode, 503)
  assert.deepEqual(responseWithoutToken.body, { error: 'exchange_rate_unavailable' })

  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => jsonResponse({ detail: TOKEN }, 502)
  const responseFromProviderFailure = mockHttpResponse()

  try {
    await withToken(TOKEN, () => handler(mockRequest('GET'), responseFromProviderFailure))
  } finally {
    globalThis.fetch = originalFetch
  }

  assert.equal(responseFromProviderFailure.statusCode, 502)
  assert.deepEqual(responseFromProviderFailure.body, { error: 'exchange_rate_unavailable' })
  assert.equal(JSON.stringify(responseFromProviderFailure.body).includes(TOKEN), false)
})
