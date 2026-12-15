import { useCallback, useEffect, useState } from 'react'
import { deriveAppliedExchangeRate } from '../services/appliedExchangeRate'
import { getExchangeRate } from '../services/exchangeRate'
import type { ExchangeRateQuote } from '../types/exchangeRate'

export type ExchangeRateState =
  | { status: 'loading' }
  | { status: 'success'; quote: ExchangeRateQuote }
  | { status: 'stale'; quote: ExchangeRateQuote }
  | { status: 'error'; message: string }

const UNKNOWN_ERROR_MESSAGE = 'No se pudo consultar el tipo de cambio. Intenta de nuevo.'

export function useExchangeRate() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ExchangeRateState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })

    void getExchangeRate(controller.signal)
      .then((quote) => {
        if (controller.signal.aborted) return
        setState(quote.stale ? { status: 'stale', quote } : { status: 'success', quote })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : UNKNOWN_ERROR_MESSAGE,
        })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => setAttempt((previous) => previous + 1), [])
  const usableQuote = state.status === 'success' ? state.quote : null
  const appliedExchangeRate = deriveAppliedExchangeRate(usableQuote)

  return { state, retry, usableQuote, appliedExchangeRate }
}
