import { ArrowDown, CircleDollarSign, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useExchangeRate } from './hooks/useExchangeRate'
import {
  calculateCrcTotal,
  formatEsCrAmount,
  parseUsdAmount,
} from './services/usdPurchaseCalculator'
import { createConfiguredWhatsAppContactLink } from './services/whatsappContact'

const rateFormatter = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function App() {
  const { state, retry, appliedExchangeRate } = useExchangeRate()
  const [usdInput, setUsdInput] = useState('')
  const [hasEditedAmount, setHasEditedAmount] = useState(false)

  const usdAmount = parseUsdAmount(usdInput)
  const estimatedCrc = appliedExchangeRate && usdAmount !== null
    ? calculateCrcTotal(usdAmount, appliedExchangeRate.appliedRate)
    : null
  const whatsappLink =
    usdAmount !== null && appliedExchangeRate !== null && estimatedCrc !== null
      ? createConfiguredWhatsAppContactLink(
          usdAmount,
          appliedExchangeRate.appliedRate,
          estimatedCrc,
        )
      : null
  const amountIsTooLarge =
    hasEditedAmount && usdAmount !== null && appliedExchangeRate !== null && estimatedCrc === null
  const showAmountError = hasEditedAmount && (usdAmount === null || amountIsTooLarge)

  const handleAmountBlur = () => {
    if (usdAmount !== null) setUsdInput(formatEsCrAmount(usdAmount))
  }

  return (
    <main className="min-h-screen px-5 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-5xl flex-col">
        <header className="flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
            aria-label="Tipo de cambio, inicio"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-950 text-white">
              <CircleDollarSign size={22} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              Chino<span className="text-blue-700">X</span>Change
            </span>
          </a>
        </header>

        <section className="flex flex-1 items-center justify-center py-16">
          <div className="w-full max-w-xl">
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Compra dólares
              </h1>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600">
                Escribe la cantidad de dólares que quieres comprar y calcula el total aproximado a pagar en colones. Luego coordina la compra por WhatsApp.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.28)] sm:p-8">
              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <label htmlFor="amount">Cantidad que compras</label>
                  <span className="font-medium text-slate-700">USD</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-medium text-slate-400" aria-hidden="true">$</span>
                  <input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={usdInput}
                    onChange={(event) => {
                      setUsdInput(event.target.value)
                      setHasEditedAmount(true)
                    }}
                    onBlur={handleAmountBlur}
                    aria-invalid={showAmountError}
                    aria-describedby={showAmountError ? 'amount-error' : undefined}
                    className="w-full min-w-0 bg-transparent text-4xl font-medium tracking-tight text-slate-900 outline-none placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 sm:text-5xl"
                  />
                </div>
                {showAmountError && (
                  <p id="amount-error" className="mt-2 text-sm text-rose-800" role="alert">
                    {amountIsTooLarge
                      ? 'Ese monto es demasiado grande para calcularlo.'
                      : 'Escribe una cantidad válida. Usa un solo punto o coma decimal.'}
                  </p>
                )}
              </div>

              <div className="relative z-10 -my-3 flex justify-center">
                <span className="flex size-10 items-center justify-center rounded-xl border-4 border-white bg-blue-50 text-blue-800">
                  <ArrowDown size={16} aria-hidden="true" />
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <span id="estimated-total-label">Total estimado a pagar</span>
                  <span className="font-medium text-slate-700">CRC</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-medium text-slate-400" aria-hidden="true">₡</span>
                  <output
                    htmlFor="amount"
                    className={`text-4xl font-medium tracking-tight sm:text-5xl ${
                      estimatedCrc === null ? 'text-slate-300' : 'text-slate-900'
                    }`}
                    aria-labelledby="estimated-total-label"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {estimatedCrc === null ? '—' : formatEsCrAmount(estimatedCrc)}
                  </output>
                </div>
              </div>

              {state.status === 'loading' && (
                <div
                  className="mt-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-5 text-slate-700"
                  role="status"
                  aria-live="polite"
                  aria-busy="true"
                >
                  <LoaderCircle className="shrink-0 animate-spin" size={17} aria-hidden="true" />
                  <p>Cargando tipo de cambio…</p>
                </div>
              )}

              {state.status === 'error' && (
                <div className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-5 text-rose-950">
                  <p role="alert">{state.message}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="shrink-0 rounded-lg border border-rose-300 px-3 py-1.5 text-sm font-semibold hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-800"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {state.status === 'success' && appliedExchangeRate && (
                <section
                  className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3.5 text-sm leading-5 text-blue-950"
                  aria-label="Tipo de cambio aplicado"
                >
                  <p className="font-semibold">Tipo de cambio aplicado</p>
                  <p className="mt-1 text-lg font-semibold">
                    ₡{rateFormatter.format(appliedExchangeRate.appliedRate)} CRC por USD
                  </p>
                </section>
              )}

              {state.status === 'success' && !appliedExchangeRate && (
                <div
                  className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-950"
                  role="status"
                  aria-live="polite"
                >
                  Tipo de cambio no disponible.
                </div>
              )}

              {state.status === 'stale' && (
                <div
                  className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-950"
                  role="status"
                  aria-live="polite"
                >
                  La tasa está desactualizada. No se puede calcular por ahora.
                </div>
              )}

              {whatsappLink ? (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  Coordinar compra por WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-6 inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500"
                >
                  Coordinar compra por WhatsApp
                </button>
              )}
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-slate-500">
              El total es aproximado. Confirma el monto al coordinar por WhatsApp.
            </p>
          </div>
        </section>

        <footer className="flex items-center justify-center border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          Compras en USD · Pagas en CRC · Costa Rica
        </footer>
      </div>
    </main>
  )
}

export default App
