import { Play, Loader2, FileText, History, Sparkles } from 'lucide-react'
import { SCENARIOS } from '../data/scenarios'
import { Card, SectionLabel, cx } from './ui'

function Field({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  rows = 4,
  accent,
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <Icon className="h-3.5 w-3.5 text-slate-400" />
          {label}
        </label>
        <span className="text-[10px] tabular-nums text-slate-400">
          {value.length}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={cx(
          'scroll-thin w-full resize-none rounded-lg border bg-slate-50/60 p-2.5 text-xs leading-relaxed text-navy-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2',
          accent || 'border-slate-200 focus:border-sky-400 focus:ring-sky-100',
        )}
      />
    </div>
  )
}

export default function LeftColumn({
  activeId,
  onSelect,
  ticket,
  setTicket,
  history,
  setHistory,
  agentField,
  setAgentField,
  onRun,
  running,
}) {
  return (
    <div className="flex flex-col gap-3">
      <Card className="p-3">
        <SectionLabel
          right={
            <span className="text-[10px] font-medium text-slate-400">
              Synthetic .example
            </span>
          }
        >
          Preset GWS Scenarios
        </SectionLabel>
        <div className="flex flex-col gap-1.5">
          {SCENARIOS.map((s) => {
            const active = s.id === activeId
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s.id)}
                className={cx(
                  'group flex items-start gap-2.5 rounded-lg border p-2 text-left transition',
                  active
                    ? 'border-navy-700 bg-navy-800 text-white shadow-card'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                <span
                  className={cx(
                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold',
                    active
                      ? 'bg-sky-400 text-navy-900'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200',
                  )}
                >
                  {s.index}
                </span>
                <span className="min-w-0">
                  <span
                    className={cx(
                      'block truncate text-[11px] font-semibold',
                      active ? 'text-white' : 'text-navy-800',
                    )}
                  >
                    {s.trapLabel}
                  </span>
                  <span
                    className={cx(
                      'block truncate text-[10px]',
                      active ? 'text-slate-300' : 'text-slate-400',
                    )}
                  >
                    {s.title}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3 p-3">
        <SectionLabel>Agent Workspace</SectionLabel>
        <Field
          label="Customer Ticket & Constraints"
          icon={FileText}
          value={ticket}
          onChange={setTicket}
          rows={4}
          placeholder="Paste the customer ticket and environment constraints…"
        />
        <Field
          label="Prior Conversation History"
          icon={History}
          value={history}
          onChange={setHistory}
          rows={4}
          placeholder="Earlier thread messages that carry constraints…"
        />
        <Field
          label="Agent Prompt & Draft Response"
          icon={Sparkles}
          value={agentField}
          onChange={setAgentField}
          rows={7}
          accent="border-indigo-200 focus:border-indigo-400 focus:ring-indigo-100"
          placeholder={"Your prompt to the LLM…\n\n--- DRAFT CLIENT RESPONSE ---\n\nThe draft you plan to send…"}
        />
        <button
          onClick={onRun}
          disabled={running}
          className={cx(
            'flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold text-white shadow-pop transition',
            running
              ? 'cursor-wait bg-navy-400'
              : 'bg-gradient-to-r from-navy-800 to-navy-700 hover:from-navy-700 hover:to-navy-600',
          )}
        >
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Auditing…
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Run Guardian AI Audit
            </>
          )}
        </button>
      </Card>
    </div>
  )
}