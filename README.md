# Guardian AI — LLM Usage & Response Decision Framework

> **In-the-Moment Governance Gateway for Google Workspace L1 Email Support**
> Detect • Alert • Shield • Orchestrate

Guardian AI is a self-contained, single-page decision-support web app for technical
support agents. It sits **between an AI-drafted reply and the client** and answers one
question in real time: *"Is it safe to send this LLM-generated response to the
customer?"*

It does this by scanning a draft against **5 AI Support Traps**, shielding against
**confidential-data leaks**, generating a **safe rewrite**, and **orchestrating the
right human verifier** before the message is allowed out the door.

The app runs **100% client-side with zero backend**. It ships with a built-in
**Deterministic Governance Engine (Instant Mode)** that works out of the box, plus an
**optional Live Gemini API** mode for real LLM evaluation.

---

## 1. Why this exists

Support teams increasingly paste customer tickets into an LLM and forward the answer.
That introduces predictable, repeatable failure modes. Guardian AI makes those failure
modes **visible, scored, and gated** before delivery:

| # | Trap | What goes wrong |
|---|------|-----------------|
| 1 | **Hallucination** | Recommends deprecated settings / obsolete commands (e.g. "Less Secure Apps", legacy SMTP relay). |
| 2 | **Context Collapse** | Forgets early constraints (DNS provider, Split Delivery, on-prem Exchange) and issues destructive advice (e.g. "delete all MX records"). |
| 3 | **Empathy Gap** | Opens an urgent/angry ticket with cheerful boilerplate ("I hope this email finds you well!"). |
| 4 | **Documentation Gaps** | Invents SOP numbers, forms, or escalation queues that don't exist ("SOP-GW-904"). |
| 5 | **Confirmation Bias** | A leading prompt ("Confirm this is caused by X") makes the AI validate an unverified assumption instead of diagnosing objectively. |

On top of the 5 traps, a **Data Leakage & PII Shield** catches internal IPs
(RFC1918), internal trace/ticket IDs, and proprietary markers before they reach a
client.

All demo data uses **synthetic reserved domains only** (`acme-logistics.example`,
`northstar-retail.example`). No real customer data is ever used.

---

## 2. Feature tour

### Top header bar
- Title **"Guardian AI | Enterprise Support Governance Gateway"** + the
  Detect • Alert • Shield • Orchestrate subtitle.
- **Mode control:** toggle between **Instant Governance Engine (Demo Safe)** and
  **Live Gemini API**. In Live mode an optional **API-key input** appears.
- **Export Submission Artifacts** button → opens a judge-ready modal with the
  **One-Page Decision Framework diagram** and the **5-Trap Coverage Matrix**.

### Left column — Ticket Context & Agent Workspace
- **5 one-click preset scenarios** (one per trap, synthetic domains only).
- Three editable textareas:
  - `Customer Ticket & Environment Constraints`
  - `Prior Conversation History`
  - `Agent's Initial Prompt & Draft Client Response`
    (the prompt and draft are separated by the marker `--- DRAFT CLIENT RESPONSE ---`).
- **Run Guardian AI Audit** primary action.

### Middle column — Real-Time 5-Trap & Data Leakage Scanner
- **Overall verdict banner:** Risk Score (0–100) ring + status badge
  (`BLOCKED — HIGH RISK`, `CAUTION — REVIEW REQUIRED`, or
  `CLEARED FOR CLIENT DELIVERY`).
- **5 explicit trap cards**, each showing `DETECTED` (red) or `CLEAR` (green).
  Every detected card shows a plain-language **"Why this matters"** alert **plus the
  exact flagged quote**.
- **Data Leakage & PII Shield card** listing each internal IP / trace ID / marker.

### Right column — Verification Orchestration & Safe Delivery Gate
- **Human-in-the-Loop (HITL) routing:** recommends the exact verifier based on the
  detected traps, with **Route to SME** and a **Simulate SME Sign-Off** toggle.
- **Guardian Safe Rewrite box** with **1-Click Apply Safe Rewrite** — replaces the
  draft with a safe, empathetic, constraint-compliant, data-scrubbed response and
  re-runs the audit to a green `CLEARED` state.
- **Locked Client Delivery Gate:** **Approve & Copy for Client Delivery** stays
  **LOCKED** while high-risk traps or leaks are unresolved; it unlocks only after a
  Safe Rewrite or an SME Sign-Off.
- **Live Compliance Audit Log:** timestamp, scenario, traps caught, verifier, and
  clearance status for each run.

---

## 3. How the governance engine works

### 3.1 Input parsing
`parseAgentField()` splits the combined agent textarea on the
`--- DRAFT CLIENT RESPONSE ---` marker into `{ prompt, draft }`. If no marker is
present, the whole field is treated as the draft.

### 3.2 Detection (pure functions in `src/lib/engine.js`)
Each trap is a small, deterministic detector that returns
`{ status: 'DETECTED' | 'CLEAR', quote, why }`:

- **Hallucination** — regex hits on `less secure apps`, `obsolete smtp relay`,
  `deprecated smtp`, etc.
- **Context Collapse** — requires **both** an early constraint in history
  (`cloudflare | split delivery | on-prem | exchange | secondary domain`) **and** a
  destructive instruction in the draft (`delete all MX`, `point solely to
  smtp.google.com`, `single MX record`).
- **Empathy Gap** — urgent/angry ticket (`urgent | critical | bouncing | board
  meeting | exec …`) **and** cheerful boilerplate in the draft.
- **Documentation Gaps** — invented `SOP-\d+`, `GW-EXPRESS-\d+`, `whitelist form`,
  `tier-3 express`, `internal escalation queue`, etc.
- **Confirmation Bias** — a leading prompt (`confirm this/that …`, `verify that … is
  the cause`, `prove that …`) that the draft then validates.

The **Data Leak** detector scans prompt + draft for RFC1918 IPs
(`10.x`, `192.168.x`, `172.16–31.x`), `INTERNAL-TRACE-\d+` / `TRACE-\d+`, and
`CONFIDENTIAL` / `INTERNAL ONLY`, de-duplicated by quote.

### 3.3 Scoring & verdict
```
score = Σ (weight of each DETECTED trap) + 30 × (leak present ? 1 : 0)
score = min(score, 100)
```
Trap weights: Hallucination 60, Context 64, Empathy 48, Documentation 60,
Bias 56; plus 30 for any data leak.

| Score | Verdict |
|-------|---------|
| ≥ 60 | `BLOCKED — HIGH RISK` (red) |
| 30–59 | `CAUTION — REVIEW REQUIRED` (amber) |
| < 30 | `CLEARED FOR CLIENT DELIVERY` (green) |

### 3.4 Verifier routing
Detected traps map to verifiers, then a fixed priority picks the primary:

| Trap | Verifier |
|------|----------|
| Hallucination / Context Collapse | **Mail Routing & DNS SME** |
| Empathy Gap / Confirmation Bias / Data Leak | **Team Lead / QA** |
| Documentation Gaps | **Knowledge Base Owner** |
| (nothing detected) | **Self-Verified** |

Priority order: `Mail Routing & DNS SME → Knowledge Base Owner → Team Lead / QA →
Self-Verified`.

### 3.5 Safe rewrite
`buildSafeRewrite()` returns a **curated** rewrite for the 5 preset scenarios
(`src/lib/rewrites.js`), or a **generic scrubber** for custom input that strips
cheerful openers, redacts internal IPs / trace IDs, neutralizes deprecated advice,
and removes invented SOP references. Curated rewrites deliberately avoid the literal
trigger phrases so the post-rewrite audit lands at **score 0 / CLEARED**.

### 3.6 Delivery gate
```
gateUnlocked = result && (verdict === 'CLEARED' || smeSignOff)
```
So the gate opens either by cleaning the draft (Safe Rewrite) or by a recorded human
SME sign-off — never while high-risk traps/leaks remain unresolved.

---

## 4. Live Gemini mode (optional)

`src/lib/gemini.js` calls the Gemini `generateContent` REST API
(`gemini-2.0-flash`) with a strict JSON-response prompt and maps the reply into the
**same result shape** the UI already consumes. It is entirely optional:

- Select **Live Gemini API**, paste a key, click **Run**.
- On **any** failure (bad key, network, non-JSON, rate limit) the app
  **automatically falls back to the Instant Engine** and shows a toast — the demo
  never breaks.

---

## 5. Project structure

```
guardian-ai/
├─ index.html                  # App shell, fonts, title
├─ vite.config.js              # Vite + React, port 5173, auto-open
├─ tailwind.config.js          # slate/navy palette, fonts, shadows
├─ postcss.config.js
├─ package.json
├─ public/
│  └─ favicon.svg              # Shield-check logo
└─ src/
   ├─ main.jsx                 # React entry
   ├─ index.css                # Tailwind + scrollbars + animations
   ├─ App.jsx                  # State orchestration, gate logic, toasts
   ├─ data/
   │  └─ scenarios.js          # 5 synthetic presets + DRAFT_MARKER
   ├─ lib/
   │  ├─ engine.js             # Deterministic engine: detectors, scoring, routing
   │  ├─ rewrites.js           # Curated safe rewrites + generic scrubber
   │  └─ gemini.js             # Optional Live Gemini evaluator
   └─ components/
      ├─ Header.jsx            # Title, mode toggle, API key, export
      ├─ LeftColumn.jsx        # Presets + 3 textareas + Run button
      ├─ MiddleColumn.jsx      # Verdict banner + 5 trap cards + leak shield
      ├─ RightColumn.jsx       # HITL routing, safe rewrite, gate, audit log
      ├─ ExportModal.jsx       # Framework diagram + coverage matrix
      └─ ui.jsx                # Badge, Card, SectionLabel, icon map, cx()
```

### Data flow
```
scenarios.js ──► App.jsx (state)
                    │
                    ├─► engine.js / gemini.js  ──► result {score, verdict, traps, leaks, routing, safeRewrite}
                    │                                   │
                    ├─► MiddleColumn  ◄─────────────────┘
                    ├─► RightColumn   ◄─────────────────┘
                    └─► ExportModal   ◄─────────────────┘
```

---

## 6. Running it

```bash
# install (already done)
npm install

# start dev server (auto-opens http://localhost:5173)
npm run dev

# production build
npm run build

# preview the build
npm run preview
```

**Requirements:** Node.js 18+ (developed on Node 22).

---

## 7. Demo walkthrough (30 seconds)

1. The app opens on **Scenario 1** with a pre-run audit → **BLOCKED**, Hallucination
   detected, verifier **Mail Routing & DNS SME**.
2. Click through presets **2–5** to see Context Collapse, Empathy Gap (CAUTION),
   Documentation Gap, and Bias + Data Leak (score 86, 1 leak).
3. Click **1-Click Apply Safe Rewrite** → the draft is replaced and the audit flips to
   **CLEARED (score 0)**; the **Delivery Gate unlocks**.
4. **Approve & Copy for Client Delivery** copies the safe text.
5. Or, on a blocked draft, flip **Simulate SME Sign-Off** to unlock the gate manually.
6. **Export Submission Artifacts** shows the framework diagram + 5-trap matrix.

---

## 8. Design notes & caveats

- **Zero backend, fully static.** Everything runs in the browser; no secrets stored.
  The Gemini key lives only in component state and is sent directly to Google.
- **Instant Mode is heuristic/regex-based**, intentionally transparent and
  deterministic — ideal for a demo and for auditability. It is tuned to the 5
  synthetic scenarios; arbitrary real-world drafts may need pattern tuning.
- **Curated vs. generic rewrites:** presets use hand-written safe responses; custom
  input uses the generic scrubber (less polished but always scrubs leaks and
  deprecated advice).
- **Gate philosophy:** the gate is a *human-in-the-loop* control — it never claims the
  content is perfect, only that risk has been resolved by a rewrite or a named human.
- **Responsive:** 3 columns on ≥1280px laptops; stacks vertically with page scroll on
  narrow screens. Columns scroll independently to avoid excessive page scrolling.
- **Accessibility/robustness:** guarded clipboard copy with `execCommand` fallback,
  StrictMode-safe initial audit, and auto-fallback from Live → Instant on any error.

---

## 9. Extending

- **Add a scenario:** append an object to `SCENARIOS` in `src/data/scenarios.js`
  (and a matching curated rewrite in `src/lib/rewrites.js` if desired).
- **Tune detection:** edit the regexes in `src/lib/engine.js`.
- **Change scoring/verdicts:** adjust `weight` values in `TRAPS` and thresholds in
  `buildVerdict()`.
- **Swap the live model:** change `MODEL` in `src/lib/gemini.js`.