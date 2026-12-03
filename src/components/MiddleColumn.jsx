import {
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  CheckCircle2,
  AlertTriangle,
  Quote,
  Lock,
  ScanSearch,
} from 'lucide-react'
import { Card, Badge, SectionLabel, TRAP_ICONS, cx } from './ui'

const TONE_HEX = { red: '#dc2626', amber: '#d97706', green: '#059669' }

function ScoreRing({ score, tone }) {
  const deg = Math.round((score / 100) * 360)
  const color = TONE_HEX[tone] || TONE_HEX.amber
  return (
    <div
      className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
      style={{
        background: `conic-gradient(${color} ${deg}deg, #e2e8f0 ${deg}deg)`,
      }}
    >
      <div className="flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full bg-white">
        <span className="text-xl font-extrabold leading-none text-navy-900">
          {score}
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
          / 100
        </span>
      </div>
    </div>
  )
}

function VerdictBanner({ result }) {
  const v = result.verdict
  const Icon = v.level === 'BLOCKED' ? ShieldX : v.level === 'CAUTION' ? ShieldAlert : ShieldCheck
  const tone = v.tone
  const bar =
    tone === 'red'
      ? 'from-red-600 to-red-500'
      : tone === 'amber'
        ? 'from-amber-500 to-amber-400'
        : 'from-emerald-600 to-emerald-500'
  const textTone =
    tone === 'red' ? 'text-red-600' : tone === 'amber' ? 'text-amber-600' : 'text-emerald-600'

  return (
    <Card className="overflow-hidden">
      <div className={cx('h-1.5 w-full bg-gradient-to-r', bar)} />
      <div className="flex items-center gap-4 p-4">
        <ScoreRing score={result.score} tone={tone} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Icon className={cx('h-5 w-5', textTone)} />
            <span className={cx('text-sm font-extrabold tracking-tight', textTone)}>
              {v.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {result.detectedKeys.length} of 5 traps detected
            {result.leakCount > 0
              ? ` • ${result.leakCount} data leak${result.leakCount > 1 ? 's' : ''}`
              : ' • no data leaks'}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone={result.engine === 'live' ? 'sky' : 'slate'}>
              {result.engine === 'live' ? 'Live Gemini' : 'Instant Engine'}
            </Badge>
            {result.urgent && <Badge tone="red">Urgent Ticket</Badge>}
            <Badge tone="navy">Risk {result.score}</Badge>
          </div>
        </div>
      </div>
    </Card>
  )
}

function TrapCard({ trap }) {
  const Icon = TRAP_ICONS[trap.icon] || AlertTriangle
  const detected = trap.status === 'DETECTED'
  return (
    <div
      className={cx(
        'rounded-xl border bg-white p-3 shadow-card transition',
        detected ? 'border-red-200' : 'border-slate-200',
      )}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={cx(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            detected ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600',
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-navy-800">{trap.name}</div>
          <div className="truncate text-[10px] text-slate-400">{trap.desc}</div>
        </div>
        <Badge tone={detected ? 'red' : 'green'}>
          {detected ? (
            <>
              <AlertTriangle className="h-3 w-3" /> Detected
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3" /> Clear
            </>
          )}
        </Badge>
      </div>

      {detected && (
        <div className="mt-2.5 space-y-2 animate-rise">
          <div className="rounded-lg bg-red-50/70 p-2">
            <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-red-500">
              Why this matters
            </div>
            <p className="text-[11px] leading-relaxed text-red-900/80">{trap.why}</p>
          </div>
          {trap.quote && (
            <div className="flex gap-1.5 rounded-lg border-l-2 border-red-400 bg-slate-50 p-2">
              <Quote className="mt-0.5 h-3 w-3 shrink-0 text-red-400" />
              <code className="text-[11px] leading-relaxed text-slate-700">
                {trap.quote}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function LeakCard({ result }) {
  const has = result.leakCount > 0
  return (
    <div
      className={cx(
        'rounded-xl border bg-white p-3 shadow-card',
        has ? 'border-red-300' : 'border-slate-200',
      )}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={cx(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            has ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600',
          )}
        >
          <Lock className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-navy-800">
            Data Leakage &amp; PII Shield
          </div>
          <div className="text-[10px] text-slate-400">
            Internal IPs, trace/ticket IDs, proprietary strings
          </div>
        </div>
        <Badge tone={has ? 'red' : 'green'}>
          {has ? `${result.leakCount} Flagged` : 'No Leaks'}
        </Badge>
      </div>

      {has ? (
        <div className="mt-2.5 space-y-1.5 animate-rise">
          {result.leaks.map((l, i) => (
            <div
              key={i}
              className="flex items-start gap-1.5 rounded-lg border-l-2 border-red-400 bg-red-50/60 p-2"
            >
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-red-500" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wide text-red-500">
                  {l.type}
                </div>
                <code className="break-words text-[11px] text-slate-700">{l.quote}</code>
              </div>
            </div>
          ))}
          <p className="px-1 text-[10px] leading-relaxed text-slate-400">
            Internal infrastructure details must never reach a client. Apply the safe
            rewrite to scrub them.
          </p>
        </div>
      ) : (
        <p className="mt-2 px-1 text-[11px] text-emerald-600">
          No internal IPs, trace IDs, or proprietary strings detected in the draft.
        </p>
      )}
    </div>
  )
}

export default function MiddleColumn({ result, running }) {
  return (
    <div className="flex flex-col gap-3">
      <SectionLabel
        right={
          <span className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <ScanSearch className="h-3.5 w-3.5" />
            5-Trap + Leak Scanner
          </span>
        }
      >
        Real-Time Diagnostics
      </SectionLabel>

      {!result ? (
        <Card className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
            <ScanSearch className="h-7 w-7 text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-navy-800">
              {running ? 'Running deterministic audit…' : 'Awaiting audit'}
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Load a preset or write your own draft, then run the Guardian AI Audit
              to scan all 5 traps and the data-leak shield.
            </p>
          </div>
        </Card>
      ) : (
        <div className="animate-rise flex flex-col gap-3">
          <VerdictBanner result={result} />
          <div className="grid grid-cols-1 gap-2.5">
            {result.traps.map((t) => (
              <TrapCard key={t.key} trap={t} />
            ))}
          </div>
          <LeakCard result={result} />
        </div>
      )}
    </div>
  )
}