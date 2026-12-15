import { APPLIED_RATE_INCREASE_PERCENT } from '../config/exchangeRate'
import type { ExchangeRateQuote } from '../types/exchangeRate'

export interface AppliedExchangeRate {
  referenceRate: number
  appliedRate: number
  increasePercent: number
}

export function deriveAppliedExchangeRate(
  quote: ExchangeRateQuote | null,
  increasePercent: number | null = APPLIED_RATE_INCREASE_PERCENT,
): AppliedExchangeRate | null {
  if (
    !quote ||
    quote.stale ||
    !Number.isFinite(quote.rate) ||
    quote.rate <= 0 ||
    increasePercent === null ||
    !Number.isFinite(increasePercent) ||
    increasePercent <= 0
  ) {
    return null
  }

  const appliedRate = Math.round(quote.rate * (1 + increasePercent / 100))
  if (!Number.isFinite(appliedRate) || appliedRate <= 0) {
    return null
  }

  return {
    referenceRate: quote.rate,
    appliedRate,
    increasePercent,
  }
}
