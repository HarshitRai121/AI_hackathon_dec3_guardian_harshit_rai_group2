import { useEffect, useState, useCallback, useRef } from 'react'
import { CheckCircle2, AlertTriangle, X } from 'lucide-react'
import Header from './components/Header'
import LeftColumn from './components/LeftColumn'
import MiddleColumn from './components/MiddleColumn'
import RightColumn from './components/RightColumn'
import ExportModal from './components/ExportModal'
import { SCENARIOS, scenarioToField } from './data/scenarios'
import { runDeterministicAudit } from './lib/engine'
import { runLiveAudit } from './lib/gemini'

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour12: false })

export default function App() {
  const first = SCENARIOS[0]
  const [mode, setMode] = useState('instant')
  const [apiKey, setApiKey] = useState('')

  const [activeId, setActiveId] = useState(first.id)
  const [ticket, setTicket] = useState(first.ticket)
  const [history, setHistory] = useState(first.history)
  const [agentField, setAgentField] = useState(scenarioToField(first))

  const [result, setResult] = useState(null)
  const [log, setLog] = useState([])
  const [running, setRunning] = useState(false)

  const [routed, setRouted] = useState(false)
  const [smeSignOff, setSmeSignOff] = useState(false)
  const [applied, setApplied] = useState(false)
  const [copied, setCopied] = useState(false)

  const [showExport, setShowExport] = useState(false)
  const [toast, setToast] = useState(null)
  const didInit = useRef(false)

  const scenarioLabel = SCENARIOS.find((s) => s.id === activeId)?.title || 'Custom Draft'

  const pushLog = useCallback((res, label) => {
    setLog((prev) =>
      [
        {
          id: uid(),
          time: nowTime(),
          scenario: label,
          level: res.verdict.level,
          traps: res.detectedKeys.length + res.leakCount,
          verifier: res.routing.primary,
        },
        ...prev,
      ].slice(0, 12),
    )
  }, [])

  // Out-of-box: preload scenario 1 and run an initial audit.
  useEffect(() => {
    if (didInit.current) return
    didInit.current = true
    const res = runDeterministicAudit({
      ticket: first.ticket,
      history: first.history,
      agentField: scenarioToField(first),
      scenarioId: first.id,
    })
    setResult(res)
    setLog([
      {
        id: uid(),
        time: nowTime(),
        scenario: first.title,
        level: res.verdict.level,
        traps: res.detectedKeys.length + res.leakCount,
        verifier: res.routing.primary,
      },
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(t)
  }, [toast])

  function loadScenario(id) {
    const s = SCENARIOS.find((x) => x.id === id)
    if (!s) return
    setActiveId(id)
    setTicket(s.ticket)
    setHistory(s.history)
    setAgentField(scenarioToField(s))
    setResult(null)
    setApplied(false)
    setSmeSignOff(false)
    setRouted(false)
    setCopied(false)
  }

  async function performAudit({ markApplied = false } = {}) {
    setRunning(true)
    setCopied(false)
    let res
    try {
      if (mode === 'live' && apiKey.trim()) {
        res = await runLiveAudit({
          apiKey: apiKey.trim(),
          ticket,
          history,
          agentField,
          scenarioId: activeId,
        })
      } else {
        res = runDeterministicAudit({ ticket, history, agentField, scenarioId: activeId })
      }
    } catch (err) {
      res = runDeterministicAudit({ ticket, history, agentField, scenarioId: activeId })
      setToast({
        type: 'warn',
        msg: `Live Gemini failed (${err.message}). Fell back to Instant Engine.`,
      })
    }

    await new Promise((r) => setTimeout(r, markApplied ? 220 : 420))

    setResult(res)
    if (markApplied) {
      setApplied(true)
    } else {
      setApplied(false)
      setSmeSignOff(false)
      setRouted(false)
    }
    pushLog(res, scenarioLabel)
    setRunning(false)
  }

  function applySafeRewrite() {
    if (!result) return
    const safe = result.safeRewrite
    setAgentField(safe)
    const res = runDeterministicAudit({
      ticket,
      history,
      agentField: safe,
      scenarioId: activeId,
    })
    setResult(res)
    setApplied(true)
    setSmeSignOff(false)
    setCopied(false)
    pushLog(res, scenarioLabel)
    setToast({
      type: 'success',
      msg: 'Safe rewrite applied — draft is now CLEARED for client delivery.',
    })
  }

  function routeToSme() {
    setRouted(true)
    setToast({ type: 'info', msg: `Routed to ${result.routing.primary} for verification.` })
  }

  function toggleSme() {
    const next = !smeSignOff
    setSmeSignOff(next)
    if (next) {
      setRouted(true)
      setToast({ type: 'success', msg: 'SME sign-off recorded — delivery gate unlocked.' })
    }
  }

  const gateUnlocked = Boolean(
    result && (result.verdict.level === 'CLEARED' || smeSignOff),
  )

  async function approveCopy() {
    if (!gateUnlocked || !result) return
    const text = result.safeRewrite
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta)
    }
    setCopied(true)
    setToast({ type: 'success', msg: 'Copied to clipboard — cleared for client delivery.' })
  }

  return (
    <div className="flex h-screen flex-col bg-slate-100 text-navy-900">
      <Header
        mode={mode}
        setMode={setMode}
        apiKey={apiKey}
        setApiKey={setApiKey}
        onExport={() => setShowExport(true)}
      />

      <main className="scroll-thin grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 xl:grid-cols-[340px_minmax(0,1fr)_380px] xl:overflow-hidden">
        <div className="scroll-thin xl:min-h-0 xl:overflow-y-auto xl:pr-1">
          <LeftColumn
            activeId={activeId}
            onSelect={loadScenario}
            ticket={ticket}
            setTicket={setTicket}
            history={history}
            setHistory={setHistory}
            agentField={agentField}
            setAgentField={setAgentField}
            onRun={() => performAudit()}
            running={running}
          />
        </div>

        <div className="scroll-thin xl:min-h-0 xl:overflow-y-auto xl:pr-1">
          <MiddleColumn result={result} running={running} />
        </div>

        <div className="scroll-thin xl:min-h-0 xl:overflow-y-auto xl:pr-1">
          <RightColumn
            result={result}
            routed={routed}
            onRoute={routeToSme}
            smeSignOff={smeSignOff}
            onToggleSme={toggleSme}
            applied={applied}
            onApply={applySafeRewrite}
            unlocked={gateUnlocked}
            copied={copied}
            onApprove={approveCopy}
            log={log}
          />
        </div>
      </main>

      <ExportModal
        open={showExport}
        onClose={() => setShowExport(false)}
        result={result}
        log={log}
      />

      {toast && (
        <div className="animate-rise fixed bottom-4 right-4 z-[60] max-w-sm">
          <div
            className={
              'flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium shadow-pop ring-1 ' +
              (toast.type === 'success'
                ? 'bg-emerald-600 text-white ring-emerald-500'
                : toast.type === 'warn'
                  ? 'bg-amber-500 text-white ring-amber-400'
                  : 'bg-navy-800 text-white ring-navy-700')
            }
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : toast.type === 'warn' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
            )}
            <span className="leading-relaxed">{toast.msg}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-1 shrink-0 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}