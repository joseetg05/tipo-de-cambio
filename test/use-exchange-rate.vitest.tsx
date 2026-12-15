import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useExchangeRate } from '../src/hooks/useExchangeRate'

const validQuote = {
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
  vi.unstubAllGlobals()
})

describe('useExchangeRate', () => {
  it('pasa de carga a éxito con una cotización utilizable', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useExchangeRate())

    expect(result.current.state.status).toBe('loading')
    await waitFor(() => expect(result.current.state.status).toBe('success'))
    expect(result.current.usableQuote).toMatchObject({ rate: 445.67, stale: false })
    expect(result.current.appliedExchangeRate).toMatchObject({
      referenceRate: 445.67,
      appliedRate: 447,
    })
  })

  it('permite reintentar después de un error', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'internal detail' }, 502))
      .mockResolvedValueOnce(jsonResponse(validQuote))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useExchangeRate())
    await waitFor(() => expect(result.current.state.status).toBe('error'))
    expect(result.current.usableQuote).toBeNull()

    act(() => result.current.retry())

    await waitFor(() => expect(result.current.state.status).toBe('success'))
    expect(result.current.usableQuote).toMatchObject({ rate: 445.67 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('expone el estado stale sin permitir usar esa cotización', async () => {
    const staleQuote = { ...validQuote, stale: true }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(staleQuote)))

    const { result } = renderHook(() => useExchangeRate())

    await waitFor(() => expect(result.current.state.status).toBe('stale'))
    expect(result.current.usableQuote).toBeNull()
    expect(result.current.appliedExchangeRate).toBeNull()
  })
})
