import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExchangeRate } from '../src/services/exchangeRate'
import type { ExchangeRateQuote } from '../src/types/exchangeRate'

const validQuote: ExchangeRateQuote = {
  baseCurrency: 'USD',
  quoteCurrency: 'CRC',
  indicator: 'venta',
  rate: 445.67,
  effectiveDate: '2026-12-14',
  fetchedAt: '2026-12-15T05:30:00.000Z',
  stale: false,
}

function mockResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getExchangeRate', () => {
  it('consulta el endpoint propio y devuelve una respuesta válida', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getExchangeRate()).resolves.toEqual(validQuote)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/exchange-rate',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('conserva el marcador de una tasa desactualizada', async () => {
    const staleQuote = { ...validQuote, stale: true }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(staleQuote)))

    await expect(getExchangeRate()).resolves.toMatchObject({ stale: true })
  })

  it('acepta que fetchedAt no venga en la respuesta', async () => {
    const quoteWithoutFetchedAt = { ...validQuote }
    delete quoteWithoutFetchedAt.fetchedAt
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(quoteWithoutFetchedAt)))

    await expect(getExchangeRate()).resolves.toEqual(quoteWithoutFetchedAt)
  })

  it.each([
    ['moneda base incorrecta', { ...validQuote, baseCurrency: 'EUR' }],
    ['indicador incorrecto', { ...validQuote, indicator: 'compra' }],
    ['tasa no positiva', { ...validQuote, rate: 0 }],
    ['fecha efectiva inválida', { ...validQuote, effectiveDate: '2026-02-30' }],
    ['marcador no booleano', { ...validQuote, stale: 'false' }],
    ['fecha de consulta inválida', { ...validQuote, fetchedAt: 'ayer' }],
  ])('rechaza una respuesta con %s', async (_caseName, body) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(body)))

    await expect(getExchangeRate()).rejects.toThrow('tasa de cambio inválida')
  })

  it('no expone detalles del servidor cuando falla el endpoint', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({ error: 'internal detail' }, 502)))

    const error = await getExchangeRate().catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).toContain('No se pudo consultar el tipo de cambio')
    expect((error as Error).message).not.toContain('internal detail')
  })
})
