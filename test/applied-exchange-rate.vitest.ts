import { describe, expect, it } from 'vitest'
import { APPLIED_RATE_INCREASE_PERCENT } from '../src/config/exchangeRate'
import { deriveAppliedExchangeRate } from '../src/services/appliedExchangeRate'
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

describe('applied exchange rate configuration', () => {
  it('uses the initial 0.35% increase estimate', () => {
    expect(APPLIED_RATE_INCREASE_PERCENT).toBe(0.35)
  })
})

describe('deriveAppliedExchangeRate', () => {
  it('applies the percentage and rounds the result to whole colones', () => {
    expect(deriveAppliedExchangeRate(validQuote)).toEqual({
      referenceRate: 445.67,
      appliedRate: 447,
      increasePercent: 0.35,
    })
  })

  it('rounds the current reference of 445.11 to 447 with the 0.35% estimate', () => {
    expect(deriveAppliedExchangeRate({ ...validQuote, rate: 445.11 })?.appliedRate).toBe(447)
  })

  it('preserves the BCCR reference rate', () => {
    deriveAppliedExchangeRate(validQuote)

    expect(validQuote.rate).toBe(445.67)
  })

  it.each([
    [100.1, 100],
    [100.2, 101],
  ])('rounds %s × 1.0035 to %s', (rate, expectedRate) => {
    expect(deriveAppliedExchangeRate({ ...validQuote, rate })?.appliedRate).toBe(expectedRate)
  })

  it('does not derive an applied rate from a stale quote', () => {
    expect(deriveAppliedExchangeRate({ ...validQuote, stale: true })).toBeNull()
  })

  it('does not derive an applied rate when the percentage is unavailable', () => {
    expect(deriveAppliedExchangeRate(validQuote, null)).toBeNull()
  })

  it('rejects invalid quote rates and invalid percentages', () => {
    expect(deriveAppliedExchangeRate({ ...validQuote, rate: 0 })).toBeNull()
    expect(deriveAppliedExchangeRate(validQuote, -0.35)).toBeNull()
  })
})
