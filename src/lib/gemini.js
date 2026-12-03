// Optional Live Gemini evaluator. Same output shape as the deterministic engine.
// Fails loudly so the caller can fall back to Instant Mode.

import { TRAPS, VERIFIER_MAP, buildVerdict } from './engine'

const MODEL = 'gemini-3.8-flash'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

function buildPrompt({ ticket, history, agentField }) {
  return `You are Guardian AI, a governance engine for Google Workspace L1 email support.
Evaluate the agent's draft for 5 AI support traps and any confidential data leaks.
Return STRICT JSON only, matching this schema:
{
  "urgent": boolean,
  "traps": { "hallucination": {"status":"DETECTED|CLEAR","quote":string,"why":string},
             "context": {...}, "empathy": {...}, "documentation": {...}, "bias": {...} },
  "leaks": [{"type":string,"quote":string}],
  "safeRewrite": string
}
Rules: quote must be an EXACT substring from the draft or prompt. why is one plain sentence.
safeRewrite must be empathetic, constraint-compliant, and contain NO internal IPs, trace IDs, or invented SOPs.

CUSTOMER TICKET:
${ticket}

PRIOR HISTORY:
${history}

AGENT PROMPT + DRAFT:
${agentField}`
}

function extractJson(text) {
  let t = (text || '').trim()
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim()
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON object in model response')
  return JSON.parse(t.slice(start, end + 1))
}

export async function runLiveAudit({ apiKey, ticket, history, agentField, scenarioId }) {
  if (!apiKey) throw new Error('Missing API key')

  const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt({ ticket, history, agentField }) }] }],
      generationConfig: { temperature: 0.15, responseMimeType: 'application/json' },
    }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Gemini ${res.status}: ${detail.slice(0, 180)}`)
  }

  const data = await res.json()
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!raw) throw new Error('Empty Gemini response')

  const parsed = extractJson(raw)

  const traps = TRAPS.map((t) => {
    const p = parsed.traps?.[t.key] || {}
    const status = String(p.status || 'CLEAR').toUpperCase() === 'DETECTED' ? 'DETECTED' : 'CLEAR'
    return {
      key: t.key,
      name: t.name,
      icon: t.icon,
      desc: t.desc,
      weight: t.weight,
      status,
      quote: status === 'DETECTED' ? String(p.quote || '') : '',
      why: status === 'DETECTED' ? String(p.why || '') : '',
    }
  })

  const leaks = Array.isArray(parsed.leaks)
    ? parsed.leaks
        .filter((l) => l && l.quote)
        .map((l) => ({ type: String(l.type || 'Confidential Data'), quote: String(l.quote) }))
    : []
  const leakCount = leaks.length

  let score = 0
  for (const t of traps) if (t.status === 'DETECTED') score += t.weight
  if (leakCount > 0) score += 30
  score = Math.min(100, score)

  const detectedKeys = traps.filter((t) => t.status === 'DETECTED').map((t) => t.key)

  const set = new Set()
  for (const k of detectedKeys) if (VERIFIER_MAP[k]) set.add(VERIFIER_MAP[k])
  if (leakCount > 0) set.add(VERIFIER_MAP.leak)
  const order = ['Mail Routing & DNS SME', 'Knowledge Base Owner', 'Team Lead / QA', 'Self-Verified']
  const verifiers = set.size ? order.filter((v) => set.has(v)) : ['Self-Verified']

  return {
    engine: 'live',
    urgent: Boolean(parsed.urgent),
    score,
    verdict: buildVerdict(score),
    traps,
    leaks,
    leakCount,
    detectedKeys,
    routing: { verifiers, primary: verifiers[0] || 'Self-Verified' },
    safeRewrite:
      String(parsed.safeRewrite || '').trim() ||
      "Thanks for reaching out. I'm reviewing this and will follow up with verified next steps shortly.",
    generatedAt: new Date().toISOString(),
  }
}