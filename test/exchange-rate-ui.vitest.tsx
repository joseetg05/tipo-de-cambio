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
  it('muestra la tasa ofrecida sin mostrar la referencia ni sus metadatos', async () => {
    let resolveResponse!: (response: Response) => void
    const fetchMock = vi.fn().mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveResponse = resolve
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(screen.getByText('Colones a dólares')).toBeInTheDocument()
    expect(screen.getByText('Pagas')).toBeInTheDocument()
    expect(screen.getByText('CRC · Colón')).toBeInTheDocument()
    expect(screen.getByText('USD · Dólar')).toBeInTheDocument()
    expect(screen.getByLabelText('Monto en colones')).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Consultando la tasa ofrecida')
    resolveResponse(jsonResponse(validQuote))

    expect(await screen.findByText('Tasa ofrecida')).toBeInTheDocument()
    expect(screen.getByText('₡447 CRC = 1 USD')).toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC = 1 USD')).not.toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Margen estimado|Fecha efectiva|Consultado/)).not.toBeInTheDocument()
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

    expect(await screen.findByText('₡447 CRC = 1 USD')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('oculta la tasa cuando la referencia está desactualizada', async () => {
    const staleQuote: ExchangeRateQuote = { ...validQuote, stale: true }
    delete staleQuote.fetchedAt
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(staleQuote)))

    render(<App />)

    expect(await screen.findByText('Tasa ofrecida no disponible temporalmente.')).toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC = 1 USD')).not.toBeInTheDocument()
    expect(screen.queryByText('₡447 CRC = 1 USD')).not.toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Margen|Fecha efectiva|Consultado/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Monto en colones')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Calcular conversión' })).toBeDisabled()
  })
})
