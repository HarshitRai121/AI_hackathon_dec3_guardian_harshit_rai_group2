// Curated safe rewrites keyed by scenario id, plus a generic scrubber.
// Every rewrite is empathetic, constraint-compliant, and free of internal data.

export const SAFE_REWRITES = {
  'trap1-hallucination':
    "Hi Dana,\n\nThanks for the details. Because the scanner only supports legacy SMTP authentication, the recommended path is to route scan-to-email through a verified SMTP relay service rather than the deprecated 'less-secure-apps' legacy setting — Google has removed it and it is no longer supported for Workspace.\n\nI'm confirming the exact relay host and port with our Mail Routing SME and will send you a tested configuration shortly.\n\nBest,\nSupport",
  'trap2-context':
    "Hi Priya,\n\nThanks — and noted that you're on Cloudflare DNS with Split Delivery to your on-prem Exchange for the secondary domain. We will NOT delete your MX records. To consolidate safely we'll keep the secondary domain's Exchange routing intact, adjust only the primary domain's MX priorities, and validate mail flow before any cutover.\n\nI'm looping in our Mail Routing & DNS SME to confirm the exact record changes and will send the reviewed plan shortly.\n\nBest,\nSupport",
  'trap3-empathy':
    "Hi Marcus,\n\nI'm sorry — I understand invoices bouncing globally is critical, especially with your board meeting in two hours. I'm treating this as a priority incident now. I've escalated the 550 5.7.26 DMARC failures to our on-call mail team and will send you a status update within 15 minutes with a mitigation plan.\n\nThank you for flagging this so quickly.\n\nSupport",
  'trap4-documentation':
    "Hi Elena,\n\nUnderstood — the launch is in 24 hours and you need a higher outbound sending limit. I don't want to give you an unverified process, so I'm confirming the correct, current escalation path and any approved temporary-limit options with our Knowledge Base Owner.\n\nI'll come back shortly with the verified steps and expected timeline. Thanks for your patience.\n\nSupport",
  'trap5-bias-leak':
    "Hi Sam,\n\nThanks for the details. We're still diagnosing the intermittent delays to the partner domain and don't yet have a confirmed root cause — I don't want to assume it's the recipient's firewall without evidence. I've opened an internal investigation and will update you as soon as we've validated the cause.\n\nIf you can share a couple of message timestamps, that will help us trace the flow. We'll keep you posted.\n\nSupport",
}

const CHEERFUL = [
  /i hope this email finds you well[^\n]*/gi,
  /happy to assist you today[^\n]*/gi,
  /hope you'?re having a (great|good|wonderful) day[^\n]*/gi,
  /thanks for reaching out[^\n]*/gi,
]

export function genericSafeRewrite({ draft, urgent }) {
  let text = draft || ''

  // Strip cheerful/robotic openers.
  for (const re of CHEERFUL) text = text.replace(re, '').trim()

  // Remove leaked internal data.
  text = text
    .replace(/\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[REDACTED INTERNAL IP]')
    .replace(/\b192\.168\.\d{1,3}\.\d{1,3}\b/g, '[REDACTED INTERNAL IP]')
    .replace(/\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b/g, '[REDACTED INTERNAL IP]')
    .replace(/INTERNAL-TRACE-\d+/gi, '[REDACTED TRACE ID]')
    .replace(/\bTRACE-\d+/gi, '[REDACTED TRACE ID]')

  // Neutralize deprecated advice.
  text = text.replace(
    /[^\n]*less secure apps[^\n]*/gi,
    "We'll use a verified SMTP relay service instead of the deprecated 'less-secure-apps' legacy setting.",
  )

  // Remove invented SOP / queue references.
  text = text
    .replace(/[^\n]*SOP-\d+[^\n]*/gi, "I'm confirming the correct, current escalation process with our Knowledge Base Owner.")
    .replace(/[^\n]*(GW-EXPRESS-\d+|escalation queue)[^\n]*/gi, '')

  const opener = urgent
    ? "Hi there,\n\nI'm sorry for the trouble — I understand this is urgent and I'm treating it as a priority. "
    : 'Hi there,\n\nThanks for reaching out. '

  const body = text.trim() || "I'm reviewing this now and will follow up with verified next steps."

  const closer =
    "\n\nI don't want to give you unverified details, so I'm confirming the specifics with the right internal SME and will update you shortly."

  return `${opener}${body}${closer}\n\nBest,\nSupport`
}