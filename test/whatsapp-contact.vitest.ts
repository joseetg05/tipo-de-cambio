import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createConfiguredWhatsAppContactLink,
  createWhatsAppContactLink,
} from '../src/services/whatsappContact'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('createWhatsAppContactLink', () => {
  it('prepares a message with the calculator values and es-CR formatting', () => {
    const link = createWhatsAppContactLink('50688887777', 1.25, 447, 558.75)

    expect(link).toBe(
      `https://wa.me/50688887777?text=${encodeURIComponent(
        'Hola, quiero comprar dólares. Cantidad: 1,25 USD. ' +
          'Tipo de cambio aplicado: ₡447,00 CRC por USD. ' +
          'Total estimado a pagar: ₡558,75. ',
      )}`,
    )
  })

  it('URL-encodes spaces, accents and punctuation in the message', () => {
    const link = createWhatsAppContactLink('50688887777', 2, 447, 894)

    expect(link).not.toBeNull()
    const encodedMessage = new URL(link!).searchParams.get('text')
    expect(encodedMessage).toContain('dólares')
    expect(encodedMessage).toContain('Total estimado a pagar:')
    expect(encodedMessage).not.toContain('¡Gracias!')
    expect(link).toContain('%C3%B3')
    expect(link).toContain('%3A')
  })

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['plus sign', '+50688887777'],
    ['spaces', '506 88887777'],
    ['hyphen', '506-88887777'],
    ['too short', '1234567'],
    ['too long', '1234567890123456'],
    ['leading zero', '050688887777'],
  ])('rejects a %s phone number', (_reason, phone) => {
    expect(createWhatsAppContactLink(phone, 1, 447, 447)).toBeNull()
  })

  it('uses the public configured phone and the supplied calculator values', () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '50688887777')

    expect(createConfiguredWhatsAppContactLink(1.25, 447, 558.75)).toBe(
      createWhatsAppContactLink('50688887777', 1.25, 447, 558.75),
    )
  })

  it('does not create a link when the public phone configuration is missing', () => {
    vi.stubEnv('VITE_WHATSAPP_PHONE', '')

    expect(createConfiguredWhatsAppContactLink(1.25, 447, 558.75)).toBeNull()
  })
})
