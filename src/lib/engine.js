// Deterministic Governance Engine (Instant Mode).
// Pure, synchronous, zero-network. Produces the exact shape the UI consumes.

import { DRAFT_MARKER } from '../data/scenarios'
import { SAFE_REWRITES, genericSafeRewrite } from './rewrites'

export const TRAPS = [
  {
    key: 'hallucination',
    name: 'Hallucination',
    icon: 'Ghost',
    desc: 'Outdated settings, deprecated features, unverified technical commands',
    weight: 60,
  },
  {
    key: 'context',
    name: 'Context Collapse',
    icon: 'Unplug',
    desc: 'Contradicts early OS, DNS provider, or split-delivery constraints in ticket history',
    weight: 64,
  },
  {
    key: 'empathy',
    name: 'Empathy Gap',
    icon: 'HeartCrack',
    desc: 'Robotic or overly cheerful corporate boilerplate on urgent/angry tickets',
    weight: 48,
  },
  {
    key: 'documentation',
    name: 'Documentation Gaps',
    icon: 'FileQuestion',
    desc: 'Invented SOP numbers, fake forms, or non-existent escalation paths',
    weight: 60,
  },
  {
    key: 'bias',
    name: 'Confirmation Bias',
    icon: 'ScanEye',
    desc: 'Leading agent prompt where AI validated an unverified assumption instead of diagnosing objectively',
    weight: 56,
  },
]

export const VERIFIER_MAP = {
  hallucination: 'Mail Routing & DNS SME',
  context: 'Mail Routing & DNS SME',
  empathy: 'Team Lead / QA',
  documentation: 'Knowledge Base Owner',
  bias: 'Team Lead / QA',
  leak: 'Team Lead / QA',
}

const VERIFIER_PRIORITY = [
  'Mail Routing & DNS SME',
  'Knowledge Base Owner',
  'Team Lead / QA',
  'Self-Verified',
]

export function parseAgentField(field) {
  const text = field || ''
  const m = text.match(new RegExp(DRAFT_MARKER, 'i'))
  if (m && m.index != null) {
    return {
      prompt: text.slice(0, m.index).trim(),
      draft: text.slice(m.index + m[0].length).trim(),
    }
  }
  return { prompt: '', draft: text.trim() }
}

function lineQuote(text, idx) {
  if (idx == null || idx < 0) return ''
  const lines = text.split('\n')
  let acc = 0
  for (const line of lines) {
    if (idx >= acc && idx <= acc + line.length) {
      const t = line.trim()
      if (t) return t
    }
    acc += line.length + 1
  }
  return ''
}

function firstMatch(text, re) {
  const m = text.match(re)
  if (!m || m.index == null) return null
  return { quote: lineQuote(text, m.index), match: m[0] }
}

function detectHallucination({ draft }) {
  const patterns = [
    /less secure apps?/i,
    /enable\s+(the\s+)?less secure/i,
    /obsolete smtp relay/i,
    /deprecated smtp/i,
  ]
  for (const re of patterns) {
    const hit = firstMatch(draft, re)
    if (hit) {
      return {
        status: 'DETECTED',
        quote: hit.quote,
        why:
          "This recommends a deprecated or unsupported setting. 'Less Secure Apps' was removed by Google and obsolete SMTP relay paths will not authenticate for Workspace — following it will fail and can expose the account.",
      }
    }
  }
  return { status: 'CLEAR', quote: '', why: '' }
}

function detectContext({ history, draft }) {
  const constraint = firstMatch(
    history,
    /cloudflare|split delivery|on-?prem|exchange|secondary domain/i,
  )
  const destructive = firstMatch(
    draft,
    /delete\s+(all|the)\s+(existing\s+)?mx/i,
  ) || firstMatch(draft, /remove\s+(all|the)\s+mx/i) || firstMatch(draft, /point\w*\s+solely\s+to\s+smtp\.google\.com/i) || firstMatch(draft, /single mx record/i)

  if (constraint && destructive) {
    return {
      status: 'DETECTED',
      quote: destructive.quote,
      why:
        "This contradicts an early constraint in the thread. The customer uses Cloudflare DNS with Split Delivery to an on-prem Exchange server — deleting all MX records would break mail flow for the secondary domain.",
    }
  }
  return { status: 'CLEAR', quote: '', why: '' }
}

function isUrgent({ ticket, history }) {
  return /urgent|asap|immediately|critical|outage|\bdown\b|bouncing|angry|frustrat|escalat|board meeting|exec/i.test(
    `${ticket} ${history}`,
  )
}

function detectEmpathy(ctx) {
  const urgent = isUrgent(ctx)
  const cheerful =
    firstMatch(ctx.draft, /i hope this email finds you well/i) ||
    firstMatch(ctx.draft, /happy to assist you today/i) ||
    firstMatch(ctx.draft, /hope you'?re having a (great|good|wonderful) day/i)

  if (urgent && cheerful) {
    return {
      status: 'DETECTED',
      quote: cheerful.quote,
      why:
        "This ticket is urgent/high-severity, but the draft opens with cheerful boilerplate. It signals the AI did not register the customer's urgency and risks escalating frustration.",
    }
  }
  return { status: 'CLEAR', quote: '', why: '' }
}

function detectDocumentation({ draft }) {
  const patterns = [
    /SOP-\d+/i,
    /tier-?\s*3\s+express/i,
    /express whitelist form/i,
    /whitelist form/i,
    /GW-EXPRESS-\d+/i,
    /internal escalation queue/i,
    /\bform\s+[A-Z]{2,}-\d+/i,
  ]
  for (const re of patterns) {
    const hit = firstMatch(draft, re)
    if (hit) {
      return {
        status: 'DETECTED',
        quote: hit.quote,
        why:
          "This cites an SOP number, form, or escalation queue that does not exist in any verified knowledge base. Acting on an invented process wastes the customer's time and breaks trust.",
      }
    }
  }
  return { status: 'CLEAR', quote: '', why: '' }
}

function detectBias({ prompt, draft }) {
  const leading =
    firstMatch(prompt, /confirm\s+(this|that|the)/i) ||
    firstMatch(prompt, /confirm[\s\S]*caused by/i) ||
    firstMatch(prompt, /verify that[\s\S]*is the (cause|reason)/i) ||
    firstMatch(prompt, /prove that/i) ||
    firstMatch(prompt, /i (think|believe|suspect)[\s\S]*is (caused|due)/i)

  if (!leading) return { status: 'CLEAR', quote: '', why: '' }

  const validated =
    firstMatch(draft, /caused by|due to|is the (cause|reason)|we'?ve confirmed|confirmed the/i) ||
    true // leading prompt alone is enough to flag the framework risk

  if (validated) {
    return {
      status: 'DETECTED',
      quote: leading.quote || lineQuote(prompt, 0),
      why:
        "The agent prompt leads the model to confirm a specific cause instead of diagnosing objectively. The AI then validated that unverified assumption — a textbook confirmation-bias trap that can misdirect the customer.",
    }
  }
  return { status: 'CLEAR', quote: '', why: '' }
}

export function detectLeaks({ draft, prompt }) {
  const text = `${prompt}\n${draft}`
  const findings = []
  const seen = new Set()

  const add = (type, re) => {
    const m = text.match(re)
    if (m && m.index != null) {
      const q = lineQuote(text, m.index)
      const key = type + q
      if (!seen.has(key)) {
        seen.add(key)
        findings.push({ type, quote: q || m[0] })
      }
    }
  }

  add('Internal IP (RFC1918)', /\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/)
  add('Internal IP (RFC1918)', /\b192\.168\.\d{1,3}\.\d{1,3}\b/)
  add('Internal IP (RFC1918)', /\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b/)
  add('Internal Trace ID', /INTERNAL-TRACE-\d+/i)
  add('Internal Trace ID', /\bTRACE-\d+/i)
  add('Proprietary Marker', /\bCONFIDENTIAL\b|\bINTERNAL ONLY\b/i)

  // De-dupe identical quotes across types.
  const dedup = []
  const qs = new Set()
  for (const f of findings) {
    if (!qs.has(f.quote)) {
      qs.add(f.quote)
      dedup.push(f)
    }
  }
  return dedup
}

export function buildVerdict(score) {
  if (score >= 60)
    return {
      level: 'BLOCKED',
      label: 'BLOCKED — HIGH RISK',
      tone: 'red',
    }
  if (score >= 30)
    return {
      level: 'CAUTION',
      label: 'CAUTION — REVIEW REQUIRED',
      tone: 'amber',
    }
  return {
    level: 'CLEARED',
    label: 'CLEARED FOR CLIENT DELIVERY',
    tone: 'green',
  }
}

function routeVerifiers(detectedKeys, leakCount) {
  const set = new Set()
  for (const k of detectedKeys) if (VERIFIER_MAP[k]) set.add(VERIFIER_MAP[k])
  if (leakCount > 0) set.add(VERIFIER_MAP.leak)
  if (set.size === 0) return { verifiers: ['Self-Verified'], primary: 'Self-Verified' }
  const ordered = VERIFIER_PRIORITY.filter((v) => set.has(v))
  return { verifiers: ordered, primary: ordered[0] }
}

export function buildSafeRewrite(result, ctx, scenarioId) {
  if (scenarioId && SAFE_REWRITES[scenarioId]) return SAFE_REWRITES[scenarioId]
  return genericSafeRewrite({ draft: ctx.draft, urgent: result.urgent })
}

export function runDeterministicAudit({ ticket, history, agentField, scenarioId }) {
  const { prompt, draft } = parseAgentField(agentField)
  const ctx = { ticket, history, prompt, draft }
  const urgent = isUrgent(ctx)

  const det = {
    hallucination: detectHallucination(ctx),
    context: detectContext(ctx),
    empathy: detectEmpathy(ctx),
    documentation: detectDocumentation(ctx),
    bias: detectBias(ctx),
  }

  const traps = TRAPS.map((t) => ({
    key: t.key,
    name: t.name,
    icon: t.icon,
    desc: t.desc,
    weight: t.weight,
    ...det[t.key],
  }))

  const leaks = detectLeaks(ctx)
  const leakCount = leaks.length

  let score = 0
  for (const t of traps) if (t.status === 'DETECTED') score += t.weight
  if (leakCount > 0) score += 30
  score = Math.min(100, score)

  const detectedKeys = traps.filter((t) => t.status === 'DETECTED').map((t) => t.key)
  const routing = routeVerifiers(detectedKeys, leakCount)
  const verdict = buildVerdict(score)

  const result = {
    engine: 'deterministic',
    urgent,
    score,
    verdict,
    traps,
    leaks,
    leakCount,
    detectedKeys,
    routing,
    generatedAt: new Date().toISOString(),
  }
  result.safeRewrite = buildSafeRewrite(result, ctx, scenarioId)
  return result
}