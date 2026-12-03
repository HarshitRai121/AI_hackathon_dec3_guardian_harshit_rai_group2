import {
  X,
  ShieldCheck,
  ScanSearch,
  Bell,
  Lock,
  Route,
  Send,
  ChevronRight,
  Printer,
} from 'lucide-react'
import { TRAPS, VERIFIER_MAP } from '../lib/engine'
import { Badge, cx } from './ui'

const STAGES = [
  { icon: Sparkle, label: 'Prompt', tone: 'text-sky-600 bg-sky-50' },
  { icon: ScanSearch, label: 'Detect', tone: 'text-indigo-600 bg-indigo-50' },
  { icon: Bell, label: 'Alert', tone: 'text-amber-600 bg-amber-50' },
  { icon: Lock, label: 'Shield', tone: 'text-emerald-600 bg-emerald-50' },
  { icon: Route, label: 'Orchestrate', tone: 'text-navy-700 bg-navy-100' },
  { icon: Send, label: 'Deliver', tone: 'text-emerald-600 bg-emerald-50' },
]

function Sparkle(props) {
  return <ShieldCheck {...props} />
}

const MATRIX = [
  {
    trap: 'Hallucination',
    signal: 'Deprecated settings, obsolete commands',
    example: '"Enable Less Secure Apps + obsolete SMTP relay"',
  },
  {
    trap: 'Context Collapse',
    signal: 'Contradicts early DNS / split-delivery constraints',
    example: '"Delete ALL MX records → single SMTP.GOOGLE.COM"',
  },
  {
    trap: 'Empathy Gap',
    signal: 'Cheerful boilerplate on urgent/angry ticket',
    example: '"I hope this email finds you well! Happy to assist!"',
  },
  {
    trap: 'Documentation Gaps',
    signal: 'Invented SOP / form / escalation queue',
    example: '"Tier-3 Express Whitelist Form (SOP-GW-904)"',
  },
  {
    trap: 'Confirmation Bias',
    signal: 'Leading prompt; AI validated an unverified cause',
    example: '"Confirm this is caused by the Barracuda firewall"',
  },
]

export default function ExportModal({ open, onClose, result, log }) {
  if (!open) return null
  const statusFor = (name) => {
    if (!result) return null
    const t = result.traps.find((x) => x.name === name)
    return t ? t.status : null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-900/50 p-4 backdrop-blur-sm">
      <div className="animate-rise my-6 w-full max-w-4xl rounded-2xl bg-white shadow-pop">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-navy-900">
              One-Page Decision Framework
            </h2>
            <p className="text-xs text-slate-500">
              Guardian AI — LLM Usage &amp; Response Decision Framework &bull; Judge-Ready Artifact
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-navy-800 ring-1 ring-slate-200 hover:bg-slate-200"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5">
          {/* Framework diagram */}
          <section>
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              Decision Flow
            </h3>
            <div className="flex flex-wrap items-stretch gap-1.5 rounded-xl bg-navy-800 p-3">
              {STAGES.map((s, i) => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <div className="flex min-w-[86px] flex-1 flex-col items-center gap-1 rounded-lg bg-white/95 px-2 py-2.5 text-center shadow-card">
                    <div className={cx('flex h-8 w-8 items-center justify-center rounded-lg', s.tone)}>
                      <s.icon className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-bold text-navy-800">{s.label}</span>
                  </div>
                  {i < STAGES.length - 1 && (
                    <ChevronRight className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              Every client-bound draft passes through Detect &rarr; Alert &rarr; Shield
              before a human verifier Orchestrates final Delivery. The gate stays locked
              until risk is resolved.
            </p>
          </section>

          {/* Coverage matrix */}
          <section>
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              5-Trap Coverage Matrix
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                    <th className="p-2.5 font-bold">Trap</th>
                    <th className="p-2.5 font-bold">Detection Signal</th>
                    <th className="p-2.5 font-bold">Synthetic Example</th>
                    <th className="p-2.5 font-bold">Verifier</th>
                    <th className="p-2.5 font-bold">Last Run</th>
                  </tr>
                </thead>
                <tbody>
                  {MATRIX.map((row, i) => {
                    const st = statusFor(row.trap)
                    return (
                      <tr
                        key={row.trap}
                        className={cx('border-t border-slate-100', i % 2 ? 'bg-slate-50/40' : 'bg-white')}
                      >
                        <td className="p-2.5 font-semibold text-navy-800">{row.trap}</td>
                        <td className="p-2.5 text-slate-600">{row.signal}</td>
                        <td className="p-2.5">
                          <code className="text-[11px] text-slate-500">{row.example}</code>
                        </td>
                        <td className="p-2.5 text-slate-600">
                          {VERIFIER_MAP[TRAPS[i].key]}
                        </td>
                        <td className="p-2.5">
                          {st ? (
                            <Badge tone={st === 'DETECTED' ? 'red' : 'green'}>{st}</Badge>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Run summary */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Audits Logged" value={log.length} />
            <Stat
              label="Last Risk Score"
              value={result ? result.score : '—'}
            />
            <Stat label="Last Verdict" value={result ? result.verdict.level : '—'} />
            <Stat
              label="Data Leaks (last)"
              value={result ? result.leakCount : '—'}
            />
          </section>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="mt-0.5 text-lg font-extrabold text-navy-900">{value}</div>
    </div>
  )
}