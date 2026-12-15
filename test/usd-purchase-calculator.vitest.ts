import { describe, expect, it } from 'vitest'
import {
  calculateCrcTotal,
  formatEsCrAmount,
  parseUsdAmount,
} from '../src/services/usdPurchaseCalculator'

describe('parseUsdAmount', () => {
  it.each([
    ['12', 12],
    ['12.5', 12.5],
    ['12,5', 12.5],
    [' 0,25 ', 0.25],
    ['1\u00a0000,00', 1000],
    ['1\u00a0234,56', 1234.56],
  ])('parses %s as a positive USD amount', (input, expected) => {
    expect(parseUsdAmount(input)).toBe(expected)
  })

  it.each([
    '',
    '   ',
    '0',
    '-1',
    'abc',
    '1,2.3',
    '1.2.3',
    '1,2,3',
    '1 000',
    '12\u00a034,56',
    '1e3',
    '9'.repeat(400),
  ])('rejects invalid USD amount %s', (input) => {
    expect(parseUsdAmount(input)).toBeNull()
  })
})

describe('calculateCrcTotal', () => {
  it('multiplies USD by the applied rate without deriving another rate', () => {
    expect(calculateCrcTotal(2.5, 447)).toBe(1117.5)
  })

  it('rejects an invalid amount or applied rate', () => {
    expect(calculateCrcTotal(0, 447)).toBeNull()
    expect(calculateCrcTotal(2.5, 0)).toBeNull()
    expect(calculateCrcTotal(Number.POSITIVE_INFINITY, 447)).toBeNull()
  })

  it('keeps the full product for calculation and formats only for display', () => {
    const total = calculateCrcTotal(1.234, 447)

    expect(total).toBeCloseTo(551.598)
    expect(formatEsCrAmount(total!)).toBe('551,60')
  })

  it('formats floating-point artifacts with exactly two es-CR decimals', () => {
    expect(formatEsCrAmount(0.1 + 0.2)).toBe('0,30')
    expect(formatEsCrAmount(447)).toBe('447,00')
  })

  it('formats large amounts with the es-CR grouping separator', () => {
    expect(formatEsCrAmount(1234.56)).toBe('1\u00a0234,56')
  })
})
