import {
  Ghost,
  Unplug,
  HeartCrack,
  FileQuestion,
  ScanEye,
} from 'lucide-react'

export const cx = (...a) => a.filter(Boolean).join(' ')

export const TRAP_ICONS = {
  Ghost,
  Unplug,
  HeartCrack,
  FileQuestion,
  ScanEye,
}

const TONES = {
  red: 'bg-red-50 text-red-700 ring-red-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  navy: 'bg-navy-800 text-white ring-navy-700',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
}

export function Badge({ tone = 'slate', children, className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset',
        TONES[tone] || TONES.slate,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Card({ className, children }) {
  return (
    <div
      className={cx(
        'rounded-xl border border-slate-200 bg-white shadow-card',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function SectionLabel({ children, right }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
        {children}
      </h3>
      {right}
    </div>
  )
}