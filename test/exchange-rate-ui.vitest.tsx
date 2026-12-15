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

describe('App purchase calculator and exchange-rate states', () => {
  it('calculates USD to CRC, shows only the applied rate, and updates as the amount changes', async () => {
    let resolveResponse!: (response: Response) => void
    const fetchMock = vi.fn().mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveResponse = resolve
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(screen.getByText('Compra de dólares')).toBeInTheDocument()
    expect(screen.getByLabelText('Cantidad que compras')).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent('Consultando la tasa ofrecida')

    const amountInput = screen.getByLabelText('Cantidad que compras')
    fireEvent.change(amountInput, { target: { value: '1.25' } })
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('—')

    resolveResponse(jsonResponse(validQuote))

    expect(await screen.findByText('Tasa de hoy usada en el cálculo')).toBeInTheDocument()
    expect(screen.getByText('₡447,00 CRC por USD')).toBeInTheDocument()
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('558,75')
    expect(screen.queryByText('Tasa base BCCR')).not.toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC por USD')).not.toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Margen estimado|Fecha efectiva|Consultado/)).not.toBeInTheDocument()

    fireEvent.blur(amountInput)
    expect(amountInput).toHaveValue('1,25')

    fireEvent.change(amountInput, { target: { value: '2' } })
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('894,00')
  })

  it.each(['', '0', '-1', 'abc', '1,2.3', '1.2.3'])(
    'rejects invalid amount %s without showing a calculated total',
    async (amount) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(validQuote)))

      render(<App />)
      await screen.findByText('Tasa de hoy usada en el cálculo')

      const amountInput = screen.getByLabelText('Cantidad que compras')
      if (amount === '') {
        fireEvent.change(amountInput, { target: { value: '1' } })
      }
      fireEvent.change(amountInput, {
        target: { value: amount },
      })

      expect(screen.getByRole('alert')).toHaveTextContent('Ingresa una cantidad USD positiva y válida')
      expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('—')
    },
  )

  it('shows a recoverable error and allows retrying', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'internal detail' }, 502))
      .mockResolvedValueOnce(jsonResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar el tipo de cambio')
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('—')
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('₡447,00 CRC por USD')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('—')
  })

  it('hides both rates and the total when the reference is stale', async () => {
    const staleQuote: ExchangeRateQuote = { ...validQuote, stale: true }
    delete staleQuote.fetchedAt
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(staleQuote)))

    render(<App />)

    expect(await screen.findByText('Tasa ofrecida no disponible temporalmente.')).toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC por USD')).not.toBeInTheDocument()
    expect(screen.queryByText('₡447,00 CRC por USD')).not.toBeInTheDocument()
    expect(screen.queryByText(/Indicador|Margen|Fecha efectiva|Consultado/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Cantidad que compras')).toBeEnabled()
    expect(screen.getByLabelText('Total estimado en colones')).toHaveTextContent('—')
  })
})
