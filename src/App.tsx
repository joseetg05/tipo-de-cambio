import { ArrowDown, ArrowLeftRight, ArrowUpRight, CircleDollarSign } from 'lucide-react'

function App() {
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

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3.5 text-sm leading-5 text-emerald-950">
                <ArrowUpRight size={17} className="mt-0.5 shrink-0" />
                <p>La tasa de referencia estará disponible cuando conectemos el servicio del BCCR.</p>
              </div>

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
