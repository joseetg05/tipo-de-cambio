import { cleanup, render, screen } from '@testing-library/react'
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
  it('shows only a generic unavailable message', () => {
    vi.mocked(useExchangeRate).mockReturnValue({
      state: { status: 'success', quote: validQuote },
      retry: vi.fn(),
      usableQuote: validQuote,
      appliedExchangeRate: null,
    })

    render(<App />)

    expect(screen.getByText('Tasa ofrecida no disponible.')).toBeInTheDocument()
    expect(screen.queryByText('₡445,67 CRC = 1 USD')).not.toBeInTheDocument()
    expect(screen.queryByText('Indicador 318 · Venta')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Monto en colones')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Calcular conversión' })).toBeDisabled()
  })
})
