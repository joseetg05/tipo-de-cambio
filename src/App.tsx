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
          <a href="/" className="flex items-center gap-3" aria-label="Tipo de cambio, inicio">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-950 text-white">
              <CircleDollarSign size={22} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              cambio<span className="text-emerald-700">claro</span>
            </span>
          </a>
          <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600">
            Costa Rica
          </span>
        </header>

        <section className="flex flex-1 items-center justify-center py-16">
          <div className="w-full max-w-xl">
            <div className="mb-8 text-center">
              <p className="mb-3 text-sm font-medium text-emerald-800">Compra de dólares</p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Tu cambio,<br className="sm:hidden" /> claro y sencillo.
              </h1>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600">
                Indica cuántos dólares deseas comprar y mira cuánto pagarías en colones.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.28)] sm:p-8">
              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <label htmlFor="amount">Cantidad que compras</label>
                  <span className="font-medium text-slate-700">USD · Dólar</span>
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
                    className="w-full min-w-0 bg-transparent text-4xl font-medium tracking-tight text-slate-900 outline-none placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-emerald-700 sm:text-5xl"
                  />
                </div>
                {showAmountError && (
                  <p id="amount-error" className="mt-2 text-sm text-rose-800" role="alert">
                    {amountIsTooLarge
                      ? 'No se puede calcular ese monto. Revisa la cantidad.'
                      : 'Ingresa una cantidad USD positiva y válida. Usa un solo separador decimal.'}
                  </p>
                )}
              </div>

              <div className="relative z-10 -my-3 flex justify-center">
                <span className="flex size-10 items-center justify-center rounded-xl border-4 border-white bg-emerald-50 text-emerald-800">
                  <ArrowDown size={16} aria-hidden="true" />
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <span>Total estimado que pagas</span>
                  <span className="font-medium text-slate-700">CRC · Colón</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-medium text-slate-400" aria-hidden="true">₡</span>
                  <p
                    className={`text-4xl font-medium tracking-tight sm:text-5xl ${
                      estimatedCrc === null ? 'text-slate-300' : 'text-slate-900'
                    }`}
                    aria-label="Total estimado en colones"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {estimatedCrc === null ? '—' : formatEsCrAmount(estimatedCrc)}
                  </p>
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
                  <p>Consultando la tasa ofrecida…</p>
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
                  className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3.5 text-sm leading-5 text-emerald-950"
                  aria-label="Tasa aplicada de hoy"
                >
                  <p className="font-semibold">Tasa de hoy usada en el cálculo</p>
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
                  Tasa ofrecida no disponible.
                </div>
              )}

              {state.status === 'stale' && (
                <div
                  className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-950"
                  role="status"
                  aria-live="polite"
                >
                  Tasa ofrecida no disponible temporalmente.
                </div>
              )}

              {whatsappLink ? (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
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
              Calculadora informativa. El monto final puede variar según la tasa aplicada.
            </p>
          </div>
        </section>

        <footer className="flex items-center justify-center border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          Compra de dólares pagando en colones · Costa Rica
        </footer>
      </div>
    </main>
  )
}

export default App
