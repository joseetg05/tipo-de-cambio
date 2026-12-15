export interface ExchangeRateQuote {
  baseCurrency: 'USD'
  quoteCurrency: 'CRC'
  indicator: 'venta'
  rate: number
  effectiveDate: string
  fetchedAt?: string
  stale: boolean
}
