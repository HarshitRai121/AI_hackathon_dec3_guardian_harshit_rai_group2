import { ShieldCheck, Download, KeyRound, Zap, Radio } from 'lucide-react'
import { cx } from './ui'

export default function Header({
  mode,
  setMode,
  apiKey,
  setApiKey,
  onExport,
}) {
  return (
    <header className="z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 xl:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-800 shadow-pop">
            <ShieldCheck className="h-6 w-6 text-sky-400" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-navy-900">
                Guardian AI
              </h1>
              <span className="hidden text-sm font-medium text-slate-400 sm:inline">
                | Enterprise Support Governance Gateway
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              In-the-Moment LLM Usage Framework &bull; Detect &bull; Alert &bull;
              Shield &bull; Orchestrate
            </p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-lg bg-slate-100 p-0.5 ring-1 ring-slate-200">
            <button
              onClick={() => setMode('instant')}
              className={cx(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
                mode === 'instant'
                  ? 'bg-white text-navy-800 shadow-card ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-slate-700',
              )}
            >
              <Zap className="h-3.5 w-3.5" />
              Instant Governance Engine
            </button>
            <button
              onClick={() => setMode('live')}
              className={cx(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
                mode === 'live'
                  ? 'bg-white text-navy-800 shadow-card ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-slate-700',
              )}
            >
              <Radio className="h-3.5 w-3.5" />
              Live Gemini API
            </button>
          </div>

          {mode === 'live' && (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5">
              <KeyRound className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Gemini API key (optional)"
                className="w-44 bg-transparent text-xs text-navy-800 outline-none placeholder:text-slate-400"
              />
            </div>
          )}

          <button
            onClick={onExport}
            className="flex items-center gap-1.5 rounded-lg bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white shadow-card transition hover:bg-navy-700"
          >
            <Download className="h-4 w-4" />
            Export Submission Artifacts
          </button>
        </div>
      </div>
    </header>
  )
}