import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App exchange rate states', () => {
  it('muestra carga y luego la tasa con su contexto', async () => {
    let resolveResponse!: (response: Response) => void
    const fetchMock = vi.fn().mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveResponse = resolve
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Consultando la tasa')
    resolveResponse(jsonResponse(validQuote))

    expect(await screen.findByText('1 USD = ₡445,67 CRC')).toBeInTheDocument()
    expect(screen.getByText('Indicador 318 · Venta')).toBeInTheDocument()
    expect(screen.getByText(/Fecha efectiva:/)).toBeInTheDocument()
    expect(screen.getByText(/Consultado:/)).toBeInTheDocument()
  })

  it('muestra un error recuperable y permite reintentar', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'internal detail' }, 502))
      .mockResolvedValueOnce(jsonResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar el tipo de cambio')
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('1 USD = ₡445,67 CRC')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('marca una tasa stale y no inventa la hora de consulta', async () => {
    const staleQuote: ExchangeRateQuote = { ...validQuote, stale: true }
    delete staleQuote.fetchedAt
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(staleQuote)))

    render(<App />)

    expect(await screen.findByText(/Dato desactualizado/)).toBeInTheDocument()
    expect(screen.getByText('Fecha efectiva: 14 de diciembre de 2026')).toBeInTheDocument()
    expect(screen.queryByText(/Consultado:/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Monto en dólares')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Calcular conversión' })).toBeDisabled()
  })
})
