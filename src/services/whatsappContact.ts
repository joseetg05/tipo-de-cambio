import { getWhatsAppPhone } from '../config/whatsapp'
import { formatEsCrAmount } from './usdPurchaseCalculator'

const INTERNATIONAL_PHONE_PATTERN = /^[1-9]\d{7,14}$/

export function createWhatsAppContactLink(
  phone: string | undefined,
  usdAmount: number,
  appliedRate: number,
  totalCrc: number,
): string | null {
  if (
    !phone ||
    !INTERNATIONAL_PHONE_PATTERN.test(phone) ||
    !Number.isFinite(usdAmount) ||
    usdAmount <= 0 ||
    !Number.isFinite(appliedRate) ||
    appliedRate <= 0 ||
    !Number.isFinite(totalCrc) ||
    totalCrc <= 0
  ) {
    return null
  }

  const message =
    `Hola, quiero comprar dólares. Cantidad: ${formatEsCrAmount(usdAmount)} USD. ` +
    `Tipo de cambio aplicado: ₡${formatEsCrAmount(appliedRate)} CRC por USD. ` +
    `Total estimado a pagar: ₡${formatEsCrAmount(totalCrc)}. `

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function createConfiguredWhatsAppContactLink(
  usdAmount: number,
  appliedRate: number,
  totalCrc: number,
): string | null {
  return createWhatsAppContactLink(
    getWhatsAppPhone(),
    usdAmount,
    appliedRate,
    totalCrc,
  )
}
