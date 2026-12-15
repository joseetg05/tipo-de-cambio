const DECIMAL_AMOUNT_PATTERN = /^\d+(?:[.,]\d+)?$/

const esCrAmountFormatter = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const esCrFormattedParts = esCrAmountFormatter.formatToParts(1234.5)
const esCrGroupSeparator = esCrFormattedParts.find((part) => part.type === 'group')?.value
const esCrDecimalSeparator =
  esCrFormattedParts.find((part) => part.type === 'decimal')?.value ?? ','

export function parseUsdAmount(input: string): number | null {
  const value = input.trim()
  if (!value) return null

  let normalizedValue: string

  if (esCrGroupSeparator && value.includes(esCrGroupSeparator)) {
    const [integerPart, ...fractionParts] = value.split(esCrDecimalSeparator)
    if (fractionParts.length > 1) return null

    const integerGroups = integerPart.split(esCrGroupSeparator)
    if (
      integerGroups.length < 2 ||
      !/^\d{1,3}$/.test(integerGroups[0]) ||
      integerGroups.slice(1).some((group) => !/^\d{3}$/.test(group))
    ) {
      return null
    }

    const fraction = fractionParts[0]
    if (fraction !== undefined && !/^\d+$/.test(fraction)) return null

    normalizedValue =
      integerGroups.join('') + (fraction === undefined ? '' : `.${fraction}`)
  } else {
    if (!DECIMAL_AMOUNT_PATTERN.test(value)) return null
    normalizedValue = value.replace(',', '.')
  }

  const amount = Number(normalizedValue)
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
