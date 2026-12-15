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
  vi.unstubAllEnvs()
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

    expect(screen.getByRole('heading', { name: 'Compra dólares' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Escribe la cantidad de dólares que quieres comprar y calcula el total aproximado a pagar en colones. Luego coordina la compra por WhatsApp.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'El total es aproximado. Confirma el monto al coordinar por WhatsApp.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Cantidad que compras')).toBeEnabled()
    expect(screen.getByText('Cargando tipo de cambio…')).toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()
    expect(screen.queryByText('₡447,00 CRC por USD')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()

    const amountInput = screen.getByLabelText('Cantidad que compras')
    fireEvent.change(amountInput, { target: { value: '1.25' } })
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')

    resolveResponse(jsonResponse(validQuote))

    expect(
      await screen.findByRole('region', { name: 'Tipo de cambio aplicado' }),
    ).toHaveTextContent('₡447,00 CRC por USD')
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('558,75')

    fireEvent.blur(amountInput)
    expect(amountInput).toHaveValue('1,25')

    fireEvent.change(amountInput, { target: { value: '2' } })
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('894,00')
  })

  it.each(['', '0', '-1', 'abc', '1,2.3', '1.2.3'])(
    'rejects invalid amount %s without showing a calculated total',
    async (amount) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(validQuote)))

      render(<App />)
      await screen.findByRole('region', { name: 'Tipo de cambio aplicado' })

      const amountInput = screen.getByLabelText('Cantidad que compras')
      if (amount === '') {
        fireEvent.change(amountInput, { target: { value: '1' } })
      }
      fireEvent.change(amountInput, {
        target: { value: amount },
      })

      expect(screen.getByRole('alert')).toHaveTextContent('Escribe una cantidad válida')
      expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')
    },
  )

  it('keeps a large USD amount valid after formatting it on blur', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(validQuote)))

    render(<App />)
    await screen.findByRole('region', { name: 'Tipo de cambio aplicado' })

    const amountInput = screen.getByLabelText('Cantidad que compras')
    fireEvent.change(amountInput, { target: { value: '1234.56' } })
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('551 848,32')

    fireEvent.blur(amountInput)

    expect(amountInput).toHaveValue('1\u00a0234,56')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('551 848,32')
  })

  it('shows a recoverable error and allows retrying', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'internal detail' }, 502))
      .mockResolvedValueOnce(jsonResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar el tipo de cambio')
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByRole('region', { name: 'Tipo de cambio aplicado' }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')
  })

  it('keeps page controls labeled and keyboard-focusable', async () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '50688887777')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(validQuote)))

    render(<App />)

    const amountInput = await screen.findByRole('textbox', { name: 'Cantidad que compras' })
    expect(amountInput).toHaveAttribute('id', 'amount')
    expect(screen.getByText('Cantidad que compras').closest('label')).toHaveAttribute(
      'for',
      'amount',
    )
    expect(screen.getByRole('main')).toContainElement(amountInput)
    expect(screen.getByRole('main')).toHaveClass('min-h-screen', 'px-5')
    const appliedRate = screen.getByRole('region', { name: 'Tipo de cambio aplicado' })
    expect(appliedRate).toHaveClass('border-blue-100', 'bg-blue-50/70')
    expect(amountInput).toHaveClass('focus-visible:ring-2')
    expect(screen.getByRole('link', { name: 'Tipo de cambio, inicio' })).toHaveClass(
      'focus-visible:outline-2',
    )

    amountInput.focus()
    expect(amountInput).toHaveFocus()

    fireEvent.change(amountInput, { target: { value: '1' } })
    const contactLink = screen.getByRole('link', { name: 'Coordinar compra por WhatsApp' })
    expect(contactLink.tabIndex).toBe(0)
    expect(contactLink).toHaveClass('focus-visible:outline-2')
    contactLink.focus()
    expect(contactLink).toHaveFocus()

    expect(screen.getByLabelText('Total estimado a pagar')).toHaveAttribute(
      'for',
      'amount',
    )
  })

  it('hides the applied rate and total when the quote is stale', async () => {
    const staleQuote: ExchangeRateQuote = { ...validQuote, stale: true }
    delete staleQuote.fetchedAt
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(staleQuote)))

    render(<App />)

    expect(await screen.findByText('La tasa está desactualizada. No se puede calcular por ahora.')).toBeInTheDocument()
    expect(screen.queryByText('₡447,00 CRC por USD')).not.toBeInTheDocument()
    expect(screen.queryByText(/BCCR|Indicador|Fecha de referencia|Referencia/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Cantidad que compras')).toBeEnabled()
    expect(screen.getByLabelText('Total estimado a pagar')).toHaveTextContent('—')
    expect(
      screen.getByRole('button', { name: 'Coordinar compra por WhatsApp' }),
    ).toBeDisabled()
  })
})
