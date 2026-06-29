# Presentation talk track — NovaChem Batch Release

**Panel:** Sandra Okafor (Head of QA) · Phil Burrows (Production Manager)
**Format:** ~15 min present, then questions. Demo from the app; this is your script.

---

## 1. How I read the brief (≈3 min)

> "Before I show you anything — here's how I read your situation, because it shaped
> every build decision."

- **The real driver is the Q3 ISO audit, not features.** Sandra, you told us the
  auditor flagged your batch-record trail last time and you're not confident with the
  same auditor again. So the *spine* of what I built is a complete, timestamped,
  attributed **audit trail** on every batch. Everything else serves that.
- **Three distinct people, three mental models.** The operator (Mike) wants a fast,
  simple form. QA wants control and a clean review queue. Phil wants status without
  chasing anyone. So I built **role-based views** — and the app enforces that operators
  can't approve their own batches (your hard requirement).
- **I scoped to Phase 1 deliberately.** The annexes are full of good ideas — CoA
  generation, LIMS integration, rework. I parked all of them, on purpose, and I'll
  show you exactly where and why.

> "Four screens, well built, that you could demo to your auditor — not ten rough ones."

## 2. Walkthrough (≈7 min) — demo the app

**Operator (Mike):**
- New Batch → five fields, draft mode. "Mike, you told us paperwork was fine but
  chasing incomplete forms wasn't. So this is deliberately short — and it won't let a
  batch through with a blank yield or a missing NC-700 supervisor sign-off."
- Enter test results → **type a value out of spec → it turns red instantly.** "This is
  the one that can't be missed. OOS is caught at entry, not two days later."

**QA (Sandra, Head of QA):**
- QA Review queue → "NC-700 sorted to the top because it's your 24-hour, high-priority
  line." 
- Open the held NC-712 batch → OOS flag, **ON HOLD** banner citing SOP §5, and Release
  is **disabled** — an OOS batch cannot go to finished goods until it's investigated.
- Reject (with a mandatory note) and **Send back to operator** (with a note) — both
  land in the audit trail. "Callum on your side flagged this: corrections that today
  happen informally now leave a formal record. That's an audit-trail win."
- Open a clean batch → **Release** → CoA issued, warehouse notified (simulated).
- Point at the **audit trail**: "Every state change — who, what, when. This is what you
  hand the auditor."

**Phil (Production Manager):**
- Dashboard → status at a glance, hold alert pinned at the top. "No ringing QA, no
  manually-updated spreadsheet. When a batch goes on hold, you're notified the moment
  it happens." The KPI row now surfaces **Rejected** as its own metric so you can see how
  many batches got knocked back — and holds stay as the red attention banner pinned to the
  top, rather than a quiet count you'd have to notice. Hold (recoverable) and Rejected
  (terminal) are deliberately treated as different things.

**Auditor (read-only):**
- Switch to the **Auditor** role → it opens straight to the **Audit Trail** screen:
  every event across every batch, newest first, with who / what / when and a one-click
  **Export for auditor**. "Sandra, this is the screen that answers last audit's finding
  directly — and the auditor gets it without being able to touch a single batch."

## 3. Assumptions made (≈2 min) — open the Scope screen

Walk the **Scope & Assumptions** page live. The headline ones:

1. **Spec limits are a representative subset, pending your sign-off.** Appendix 1 has 47
   codes and, frankly, it's messy — ranges, minimums-only, "check with customer" notes.
   I loaded 6 representative codes so OOS flagging is real and demoable. **And I want to
   flag one live:** NC-712 viscosity — your LIMS says 4200 cP, Appendix 1 Rev 12 says
   4500. Mike failed a batch last week on the old limit that would pass the new one.
   *That's exactly the kind of thing a single source of truth fixes.*
2. **Workflow = 4 states + Hold overlay + Send-back.** I dropped "Submitted/Under
   Review" as too granular — you want to know *pending or done*, not when QA picked it up.
3. **Segregation of duties is flagged, not hard-blocked** in Phase 1 (90% of the value,
   a fraction of the build).
4. **Supervisor countersign is a checkbox**, not a separate workflow step.
5. **Hold notifications are simulated** in the demo (no live email/backend per the brief).
6. **Hold and Rejected are tracked as distinct states.** Discovery left this open. I
   treat Hold as a recoverable overlay (OOS pending investigation) and Rejected as a
   terminal disposition with quarantine + a recorded reason — so the dashboard counts
   them separately.

## 4. What I'd do next (≈1 min)

- Validate Appendix 1 with you and load all 47 codes (this unblocks real OOS config).
- Confirm the **audit date** so we can firm up the timeline — you need it live ~8 weeks
  before the audit.
- Wire real hold notifications to Phil's phone.
- Design the **rework** workflow (parked, but you'll want it).
- Then scope **CoA auto-generation** — but only once the spec data is trustworthy.

---

## Likely pushback — and answers

**"Why not hard-block operators from approving their own batches?"**
It's enforced in the UI now (operators don't see approve actions). A hard system block
tied to real user identity is Phase 2 when we add auth — the brief said don't build auth.
Phase 1 gets the behaviour without the overhead.

**"The dashboard shows batch count — what about yield/volume?"**
Phil asked for status, not volume, so count leads. Yield is already a secondary metric on
the Released card. It's a one-line change to promote it if you decide you want it.

**"What happens if the system goes down mid-shift?"** (Mike's concern)
Real one. Phase 1 keeps paper as the fallback of record during rollout; the app doesn't
replace the SOP overnight. We'd plan a parallel-run period before the audit.

**"Why no LIMS integration / CoA generation?"**
LIMS v2.1 is being retired — building to it is throwaway work; we revisit at v3. CoA
needs trustworthy spec data and likely SAP — it's a real project, not a checkbox. Both
are explicitly in the Phase 2 list, not forgotten.

**"Is the audit trail tamper-proof?"**
In the demo it's illustrative. In production it's append-only with user attribution and
timestamps — which is precisely what the ISO surveillance audit wants to see.
