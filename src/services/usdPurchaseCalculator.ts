const DECIMAL_AMOUNT_PATTERN = /^\d+(?:[.,]\d+)?$/

const esCrAmountFormatter = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function parseUsdAmount(input: string): number | null {
  const value = input.trim()
  if (!DECIMAL_AMOUNT_PATTERN.test(value)) return null

  const amount = Number(value.replace(',', '.'))
  return Number.isFinite(amount) && amount > 0 ? amount : null
}

export function calculateCrcTotal(usdAmount: number, appliedRate: number): number | null {
  if (
    !Number.isFinite(usdAmount) ||
    usdAmount <= 0 ||
    !Number.isFinite(appliedRate) ||
    appliedRate <= 0
  ) {
    return null
  }

  const total = usdAmount * appliedRate
  return Number.isFinite(total) && total > 0 ? total : null
}

export function formatEsCrAmount(value: number): string {
  return esCrAmountFormatter.format(value)
}
