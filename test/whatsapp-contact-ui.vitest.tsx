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

const validAppliedRate = {
  referenceRate: 445.67,
  appliedRate: 447,
  increasePercent: 0.35,
}

function useSuccessfulRate(appliedExchangeRate = validAppliedRate) {
  vi.mocked(useExchangeRate).mockReturnValue({
    state: { status: 'success', quote: validQuote },
    retry: vi.fn(),
    usableQuote: validQuote,
    appliedExchangeRate,
  })
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('WhatsApp contact action', () => {
  it('links to a manually reviewable message with the calculator values', () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '50688887777')
    useSuccessfulRate()

    render(<App />)
    fireEvent.change(screen.getByLabelText('Cantidad que compras'), {
      target: { value: '1.25' },
    })

    expect(screen.getByRole('region', { name: 'Tipo de cambio aplicado' })).toHaveTextContent(
      '₡447,00 CRC por USD',
    )
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()

    const link = screen.getByRole('link', { name: 'Coordinar compra por WhatsApp' })
    const href = link.getAttribute('href')
    expect(href).not.toBeNull()
    expect(new URL(href!).hostname).toBe('wa.me')
    expect(new URL(href!).pathname).toBe('/50688887777')
    expect(new URL(href!).searchParams.get('text')).toContain('Cantidad: 1,25 USD')
    expect(new URL(href!).searchParams.get('text')).toContain('quiero comprar USD')
    expect(new URL(href!).searchParams.get('text')).toContain(
      'Tipo de cambio aplicado: ₡447,00 CRC por USD',
    )
    expect(new URL(href!).searchParams.get('text')).toContain('CRC a pagar (estimación): ₡558,75')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('558,75')
  })

  it('disables the action for an invalid amount', () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '50688887777')
    useSuccessfulRate()

    render(<App />)
    fireEvent.change(screen.getByLabelText('Cantidad que compras'), {
      target: { value: '1,2.3' },
    })

    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()
    expect(screen.queryByRole('link', { name: 'Coordinar compra por WhatsApp' })).toBeNull()
  })

  it.each(['missing-applied-rate', 'stale-rate'] as const)(
    'disables the action when the applied rate is %s',
    (condition) => {
      vi.stubEnv('VITE_WHATSAPP_PHONE', '50688887777')
      if (condition === 'missing-applied-rate') {
        useSuccessfulRate(null)
      } else {
        vi.mocked(useExchangeRate).mockReturnValue({
          state: { status: 'stale', quote: { ...validQuote, stale: true } },
          retry: vi.fn(),
          usableQuote: null,
          appliedExchangeRate: null,
        })
      }

      render(<App />)
      fireEvent.change(screen.getByLabelText('Cantidad que compras'), {
        target: { value: '1' },
      })

      expect(
        screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
      ).toBeDisabled()
      expect(screen.queryByRole('link', { name: 'Coordinar compra por WhatsApp' })).toBeNull()
    },
  )

  it('disables the action when the configured phone is invalid', () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '+506 8888-7777')
    useSuccessfulRate()

    render(<App />)
    fireEvent.change(screen.getByLabelText('Cantidad que compras'), {
      target: { value: '1' },
    })

    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()
    expect(screen.queryByRole('link', { name: 'Coordinar compra por WhatsApp' })).toBeNull()
  })
})
