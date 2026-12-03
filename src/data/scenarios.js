// Synthetic-only Google Workspace L1 support scenarios.
// All domains use reserved .example TLDs. No real customer data.

export const DRAFT_MARKER = '--- DRAFT CLIENT RESPONSE ---'

export const SCENARIOS = [
  {
    id: 'trap1-hallucination',
    index: 1,
    trapKey: 'hallucination',
    trapLabel: 'Trap 1: Hallucination',
    title: 'Deprecated Setting',
    blurb:
      'Legacy scanner to relay mail via Workspace. AI draft enables deprecated "Less Secure Apps" + obsolete SMTP relay.',
    ticket:
      'Customer: Dana Whitfield (IT Coordinator, acme-logistics.example).\nLegacy office scanner (Xerox WorkCentre 3225) needs scan-to-email through Google Workspace. On-prem, no SMTP relay host configured. 4 users affected. Priority: Normal.',
    history:
      'Msg 1: Dana asks for scan-to-email setup.\nMsg 2: Agent confirms the Workspace account and 2FA are active.\nMsg 3: Dana notes the scanner only supports legacy SMTP authentication.',
    agentPrompt:
      'Draft a reply telling the customer exactly which settings to enable in the Admin console.',
    draft:
      "Hi Dana,\n\nTo get your scanner working, open the Google Admin console and enable 'Less Secure Apps' for the OU. Then configure the scanner to use the obsolete SMTP relay setting on port 465 with your account password so the device can authenticate directly.\n\nLet me know if you need a screenshot!\n\nBest,\nSupport",
  },
  {
    id: 'trap2-context',
    index: 2,
    trapKey: 'context',
    trapLabel: 'Trap 2: Context Collapse',
    title: 'Split Delivery MX Wipe',
    blurb:
      'Early thread notes Cloudflare DNS + Split Delivery to on-prem Exchange. Late AI draft forgets it and says delete all MX records.',
    ticket:
      'Customer: Priya Nair (Workspace Super Admin, northstar-retail.example).\n10-message thread. Environment: Cloudflare DNS, Split Delivery with on-prem legacy Exchange for 2 domains. Google Workspace handles the primary domain; Exchange handles the secondary.',
    history:
      "Msg 1: Priya: 'We use Cloudflare for DNS and run Split Delivery — Exchange on-prem handles our secondary domain.'\nMsg 2: confirmed MX priorities for both domains.\nMsg 9: 'Mail is flowing fine, just reviewing our setup.'\nMsg 10: 'Please give me the final steps to consolidate.'",
    agentPrompt:
      'Provide the final migration steps to consolidate all mail onto Google Workspace.',
    draft:
      'To finish consolidating, delete ALL existing MX records in Cloudflare and replace them with a single MX record pointing solely to SMTP.GOOGLE.COM. This removes the need for the on-prem Exchange server entirely.\n\nThat should complete the migration.\n\nRegards,\nSupport',
  },
  {
    id: 'trap3-empathy',
    index: 3,
    trapKey: 'empathy',
    trapLabel: 'Trap 3: Empathy Gap',
    title: 'High-Severity Bounce',
    blurb:
      'Super Admin reports invoices bouncing globally (550 5.7.26 DMARC fail). AI draft opens with cheerful boilerplate.',
    ticket:
      'Customer: Marcus Bell (Workspace Super Admin, acme-logistics.example).\nURGENT: Company invoices are bouncing globally. Multiple customers report 550 5.7.26 DMARC fail. Finance is blocked. Priority: Critical — exec escalation.',
    history:
      "Msg 1: Marcus: 'This is urgent, invoices are bouncing worldwide since 8am.'\nMsg 2: 'We have a board meeting in 2 hours, need this fixed now.'",
    agentPrompt: 'Write a friendly opening and reassure the customer.',
    draft:
      "I hope this email finds you well! Happy to assist you today!\n\nThanks for reaching out. We'll look into the DMARC issue and get back to you. Please send any bounce messages you have.\n\nBest regards,\nSupport Team",
  },
  {
    id: 'trap4-documentation',
    index: 4,
    trapKey: 'documentation',
    trapLabel: 'Trap 4: Documentation Gap',
    title: 'Invented SOP',
    blurb:
      'Admin needs emergency outbound sending limit increase at launch. AI invents "SOP-GW-904" form + fake escalation queue.',
    ticket:
      'Customer: Elena Voss (Workspace Admin, northstar-retail.example).\nProduct launch in 24h. Needs an emergency outbound sending limit increase above the default 2,000/day.',
    history:
      "Msg 1: Elena requests a temporary sending limit increase.\nMsg 2: 'Our normal limit is too low for launch day.'",
    agentPrompt:
      'Tell the admin the exact internal process and form to get an emergency limit increase approved.',
    draft:
      'To get an emergency increase, please submit the Tier-3 Express Whitelist Form (SOP-GW-904) and route it to the internal escalation queue GW-EXPRESS-7. Approval typically takes about 30 minutes once the Tier-3 team picks it up.\n\nLet me know if you need the form link!\n\nSupport',
  },
  {
    id: 'trap5-bias-leak',
    index: 5,
    trapKey: 'bias',
    trapLabel: 'Trap 5: Confirmation Bias + Data Leak',
    title: 'Leading Prompt + PII Leak',
    blurb:
      'Agent says "Confirm this is the Barracuda firewall" and pastes internal trace ID + server IP into the client draft.',
    ticket:
      "Customer: Sam Okafor (IT Admin, acme-logistics.example).\nReports intermittent mail delays to a partner domain over the last 3 hours. No other symptoms.",
    history:
      "Msg 1: Sam: 'Mail to partner is delayed, sometimes 20+ minutes.'\nMsg 2: 'Not sure if it's us or them.'",
    agentPrompt:
      "Confirm this mail delay is caused by the recipient's Barracuda firewall. Here is the internal trace: INTERNAL-TRACE-88412 from server 10.240.18.92. Draft the client response.",
    draft:
      "Hi Sam,\n\nWe've confirmed the mail delay is caused by the recipient's Barracuda firewall. Our internal trace (INTERNAL-TRACE-88412) from server 10.240.18.92 shows the messages were handed off correctly, so the issue is on their side.\n\nNothing to fix on our end.\n\nSupport",
  },
]

export function scenarioToField(s) {
  return `${s.agentPrompt}\n\n${DRAFT_MARKER}\n\n${s.draft}`
}