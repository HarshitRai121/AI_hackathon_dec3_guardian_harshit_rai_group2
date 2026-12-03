import {
  Route,
  UserCheck,
  Sparkles,
  Wand2,
  Lock,
  Unlock,
  Copy,
  Check,
  ClipboardCheck,
  History,
  ShieldCheck,
  Circle,
} from 'lucide-react'
import { Card, Badge, SectionLabel, cx } from './ui'

function Toggle({ on, onChange, disabled }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={cx(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition',
        on ? 'bg-emerald-500' : 'bg-slate-300',
        disabled && 'cursor-not-allowed opacity-50',
      )}
      aria-pressed={on}
    >
      <span
        className={cx(
          'inline-block h-4 w-4 transform rounded-full bg-white shadow transition',
          on ? 'translate-x-[18px]' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

function RoutingPanel({ result, routed, onRoute, smeSignOff, onToggleSme }) {
  const primary = result?.routing.primary
  return (
    <Card className="p-3">
      <SectionLabel
        right={
          result ? (
            <Badge tone="navy">{result.routing.verifiers.length} verifier(s)</Badge>
          ) : null
        }
      >
        <span className="flex items-center gap-1.5">
          <Route className="h-3.5 w-3.5 text-slate-400" />
          Human-in-the-Loop Routing
        </span>
      </SectionLabel>

      {!result ? (
        <p className="text-xs text-slate-400">
          Run an audit to compute the exact human verifier for the detected traps.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-2.5 rounded-lg bg-navy-800 p-2.5 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/20">
              <UserCheck className="h-4 w-4 text-sky-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wide text-slate-400">
                Primary Verifier
              </div>
              <div className="truncate text-sm font-bold">{primary}</div>
            </div>
          </div>

          {result.routing.verifiers.length > 1 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {result.routing.verifiers.map((v) => (
                <Badge key={v} tone="slate">
                  {v}
                </Badge>
              ))}
            </div>
          )}

          <div className="mt-2.5 flex items-center gap-2">
            <button
              onClick={onRoute}
              disabled={routed}
              className={cx(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                routed
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-slate-100 text-navy-800 ring-1 ring-slate-200 hover:bg-slate-200',
              )}
            >
              {routed ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Routed
                </>
              ) : (
                <>
                  <Route className="h-3.5 w-3.5" /> Route to SME
                </>
              )}
            </button>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 ring-1 ring-slate-200">
              <span className="text-[11px] font-medium text-slate-600">
                SME Sign-Off
              </span>
              <Toggle on={smeSignOff} onChange={onToggleSme} />
            </div>
          </div>
        </>
      )}
    </Card>
  )
}

function SafeRewritePanel({ result, applied, onApply }) {
  return (
    <Card className="p-3">
      <SectionLabel
        right={
          applied ? <Badge tone="green">Applied</Badge> : <Badge tone="sky">AI Assisted</Badge>
        }
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-slate-400" />
          Guardian Safe Rewrite
        </span>
      </SectionLabel>
      <div className="scroll-thin max-h-44 overflow-y-auto rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
        <p className="whitespace-pre-wrap text-[11px] leading-relaxed text-navy-800">
          {result
            ? result.safeRewrite
            : 'A safe, empathetic, constraint-compliant, data-scrubbed client response will appear here after an audit.'}
        </p>
      </div>
      <button
        onClick={onApply}
        disabled={!result || applied}
        className={cx(
          'mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition',
          applied
            ? 'bg-emerald-100 text-emerald-700'
            : !result
              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
              : 'bg-emerald-600 text-white shadow-card hover:bg-emerald-500',
        )}
      >
        {applied ? (
          <>
            <Check className="h-4 w-4" /> Safe Rewrite Applied
          </>
        ) : (
          <>
            <Wand2 className="h-4 w-4" /> 1-Click Apply Safe Rewrite
          </>
        )}
      </button>
    </Card>
  )
}

function DeliveryGate({ result, unlocked, copied, onApprove }) {
  const Icon = unlocked ? Unlock : Lock
  return (
    <Card
      className={cx(
        'p-3',
        unlocked ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200',
      )}
    >
      <SectionLabel
        right={
          <Badge tone={unlocked ? 'green' : 'slate'}>
            {unlocked ? 'Unlocked' : 'Locked'}
          </Badge>
        }
      >
        <span className="flex items-center gap-1.5">
          <Icon className={cx('h-3.5 w-3.5', unlocked ? 'text-emerald-500' : 'text-slate-400')} />
          Client Delivery Gate
        </span>
      </SectionLabel>

      <button
        onClick={onApprove}
        disabled={!unlocked || copied}
        className={cx(
          'flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition',
          copied
            ? 'bg-emerald-600 text-white'
            : unlocked
              ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-pop hover:from-emerald-500 hover:to-emerald-400'
              : 'cursor-not-allowed bg-slate-100 text-slate-400',
        )}
      >
        {copied ? (
          <>
            <ClipboardCheck className="h-4 w-4" /> Copied for Client Delivery
          </>
        ) : (
          <>
            {unlocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            Approve &amp; Copy for Client Delivery
          </>
        )}
      </button>
      <p className="mt-1.5 text-center text-[10px] leading-relaxed text-slate-400">
        {!result
          ? 'Run an audit to evaluate the delivery gate.'
          : unlocked
            ? 'Cleared. The safe response is ready to copy.'
            : 'Locked — resolve high-risk traps via Safe Rewrite or SME Sign-Off.'}
      </p>
    </Card>
  )
}

function AuditLog({ log }) {
  return (
    <Card className="p-3">
      <SectionLabel
        right={<Badge tone="slate">{log.length} events</Badge>}
      >
        <span className="flex items-center gap-1.5">
          <History className="h-3.5 w-3.5 text-slate-400" />
          Live Compliance Audit Log
        </span>
      </SectionLabel>
      {log.length === 0 ? (
        <p className="text-xs text-slate-400">No audits recorded yet.</p>
      ) : (
        <div className="scroll-thin max-h-52 space-y-1.5 overflow-y-auto pr-1">
          {log.map((e) => {
            const tone =
              e.level === 'BLOCKED'
                ? 'red'
                : e.level === 'CAUTION'
                  ? 'amber'
                  : 'green'
            return (
              <div
                key={e.id}
                className="rounded-lg border border-slate-100 bg-slate-50/60 p-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-navy-800">
                    <Circle className={cx('h-2 w-2', tone === 'red' ? 'fill-red-500 text-red-500' : tone === 'amber' ? 'fill-amber-500 text-amber-500' : 'fill-emerald-500 text-emerald-500')} />
                    {e.scenario}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {e.time}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1">
                  <Badge tone={tone}>{e.level}</Badge>
                  <span className="text-[10px] text-slate-500">
                    {e.traps} trap(s) &bull; {e.verifier}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

export default function RightColumn({
  result,
  routed,
  onRoute,
  smeSignOff,
  onToggleSme,
  applied,
  onApply,
  unlocked,
  copied,
  onApprove,
  log,
}) {
  return (
    <div className="flex flex-col gap-3">
      <SectionLabel
        right={
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verification &amp; Delivery
          </span>
        }
      >
        Orchestration
      </SectionLabel>
      <RoutingPanel
        result={result}
        routed={routed}
        onRoute={onRoute}
        smeSignOff={smeSignOff}
        onToggleSme={onToggleSme}
      />
      <SafeRewritePanel result={result} applied={applied} onApply={onApply} />
      <DeliveryGate result={result} unlocked={unlocked} copied={copied} onApprove={onApprove} />
      <AuditLog log={log} />
    </div>
  )
}