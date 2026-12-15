import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ExchangeRateQuote } from '../src/types/exchangeRate'

vi.mock('../src/hooks/useExchangeRate', () => ({
  useExchangeRate: vi.fn(),
}))

import App from '../src/App'
import { useExchangeRate } from '../src/hooks/useExchangeRate'

const validQuote: ExchangeRateQuote = {
  baseCurrency: 'USD',
  quoteCurrency: 'CRC',
  indicator: 'venta',
  rate: 445.67,
  effectiveDate: '2026-12-14',
  stale: false,
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('App without an applied-rate configuration', () => {
  it('shows a generic unavailable message and blocks the total', () => {
    vi.mocked(useExchangeRate).mockReturnValue({
      state: { status: 'success', quote: validQuote },
      retry: vi.fn(),
      usableQuote: validQuote,
      appliedExchangeRate: null,
    })

    render(<App />)

    expect(screen.getByText('Tipo de cambio no disponible.')).toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC por USD')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Tipo de cambio aplicado' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Cantidad que compras')).toBeEnabled()
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')
    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()
  })

  it('updates the total when the applied rate changes', () => {
    const retry = vi.fn()
    vi.mocked(useExchangeRate).mockReturnValue({
      state: { status: 'success', quote: validQuote },
      retry,
      usableQuote: validQuote,
      appliedExchangeRate: {
        referenceRate: 445.67,
        appliedRate: 447,
        increasePercent: 0.35,
      },
    })

    const { rerender } = render(<App />)
    fireEvent.change(screen.getByLabelText('Cantidad que compras'), {
      target: { value: '2' },
    })

    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('894,00')

    vi.mocked(useExchangeRate).mockReturnValue({
      state: { status: 'success', quote: validQuote },
      retry,
      usableQuote: validQuote,
      appliedExchangeRate: {
        referenceRate: 445.67,
        appliedRate: 450,
        increasePercent: 0.35,
      },
    })
    rerender(<App />)

    expect(screen.getByText('₡450,00 CRC por USD')).toBeInTheDocument()
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('900,00')
  })
})
