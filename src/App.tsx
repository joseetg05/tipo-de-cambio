import { ArrowDown, ArrowLeftRight, ArrowUpRight, CircleDollarSign, LoaderCircle } from 'lucide-react'
import { useExchangeRate } from './hooks/useExchangeRate'

const rateFormatter = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const effectiveDateFormatter = new Intl.DateTimeFormat('es-CR', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

const fetchedAtFormatter = new Intl.DateTimeFormat('es-CR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Costa_Rica',
})

function formatEffectiveDate(value: string) {
  return effectiveDateFormatter.format(new Date(`${value}T00:00:00.000Z`))
}

function formatFetchedAt(value: string) {
  return fetchedAtFormatter.format(new Date(value))
}

function App() {
  const { state, retry } = useExchangeRate()
  const quote = state.status === 'success' || state.status === 'stale' ? state.quote : null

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
              <p className="mb-3 text-sm font-medium text-emerald-800">Dólares a colones</p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Tu cambio,<br className="sm:hidden" /> claro y sencillo.
              </h1>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600">
                Consulta el tipo de cambio de referencia y calcula tu conversión.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.28)] sm:p-8">
              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <label htmlFor="amount">Envías</label>
                  <span className="font-medium text-slate-700">USD · Dólar</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-medium text-slate-400">$</span>
                  <input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    className="w-full min-w-0 bg-transparent text-4xl font-medium tracking-tight text-slate-900 outline-none placeholder:text-slate-300 sm:text-5xl"
                    aria-label="Monto en dólares"
                    disabled
                  />
                </div>
              </div>

              <div className="relative z-10 -my-3 flex justify-center">
                <span className="flex size-10 items-center justify-center rounded-xl border-4 border-white bg-emerald-50 text-emerald-800">
                  <ArrowDown size={16} />
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                  <span>Recibes</span>
                  <span className="font-medium text-slate-700">CRC · Colón</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-medium text-slate-400">₡</span>
                  <p className="text-4xl font-medium tracking-tight text-slate-300 sm:text-5xl">—</p>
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
                  <p>Consultando la tasa de venta del BCCR…</p>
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

              {quote && (
                <div
                  className={`mt-6 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm leading-5 ${
                    quote.stale
                      ? 'border-amber-200 bg-amber-50 text-amber-950'
                      : 'border-emerald-100 bg-emerald-50/70 text-emerald-950'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <ArrowUpRight size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Tipo de cambio de venta BCCR</p>
                    <p className="mt-1 text-lg font-semibold">
                      1 USD = ₡{rateFormatter.format(quote.rate)} CRC
                    </p>
                    <p>Indicador 318 · Venta</p>
                    <p>Fecha efectiva: {formatEffectiveDate(quote.effectiveDate)}</p>
                    {quote.fetchedAt && <p>Consultado: {formatFetchedAt(quote.fetchedAt)}</p>}
                    {quote.stale && (
                      <p className="mt-2 font-semibold">
                        Dato desactualizado. No disponible para cálculo o contacto.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-950 px-5 py-3.5 text-sm font-semibold text-white opacity-50"
              >
                <ArrowLeftRight size={17} />
                Calcular conversión
              </button>
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-slate-500">
              Calculadora informativa. El monto final puede variar según la tasa aplicada.
            </p>
          </div>
        </section>

        <footer className="flex items-center justify-center border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          Tipo de cambio de referencia · Costa Rica
        </footer>
      </div>
    </main>
  )
}

export default App
