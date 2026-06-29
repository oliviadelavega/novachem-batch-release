# NovaChem Batch Release — Worldover demo

A demo of a digital **batch release & QA workflow** for NovaChem Specialties, built
for the Worldover Product Implementation technical test.

## How to open

**Double-click `index.html`.** That's it — it runs in any browser, no install, no
server, no internet needed. (Built as plain HTML/CSS/JS so it Just Works during a
live presentation.)

## What it does

Four screens covering the core workflow the brief asked for:

| Screen | What it shows |
|---|---|
| **Dashboard** | Release status at a glance — KPIs, status breakdown, filter by line / date / status. Hold alerts surfaced at the top. This is Sandra & Phil's "stop chasing QA by email" view. |
| **Batch Log** | Operators log a batch (draft mode), enter test results, and submit for QA. Supervisor sign-off checkbox for NC-700/900. |
| **QA Review** | Pending queue (high-priority NC-700 sorted first). Release / Reject (with note) / Send back. Segregation-of-duties warning. OOS batches can't be released until investigated. |
| **Scope & Assumptions** | The process artefact: what we built for Phase 1, what we parked, and every assumption logged. |

### Try this (60-second demo path)

1. **Operator** (default role) → click a draft batch → **Enter test results** → type a
   viscosity above the spec limit and watch it flag **red live**.
2. Switch to **QA** (bottom-left role switcher) → open the held NC-712 batch → see the
   OOS flag, the **ON HOLD** banner, the full **audit trail**, and Release disabled.
3. Open a clean pending batch → **Release** → watch the CoA/warehouse toast and the
   audit trail update.
4. Switch to **Prod. Mgr** → **Dashboard** → the hold alert is right at the top.

## The spine: audit trail

Sandra's real driver isn't features — it's the **Q3 ISO surveillance audit** (the
auditor flagged her batch-record trail last time). So every batch carries a complete,
timestamped, attributed event log. That's the single most important thing this app does.

## Files

- `index.html` — shell
- `styles.css` — design system
- `data.js` — product spec limits (Appendix 1 subset) + seeded demo batches
- `app.js` — application logic
- `PRESENTATION.md` — the 15-minute talk track for the panel

See **Scope & Assumptions** in the app (or `PRESENTATION.md`) for what was
deliberately left out and why.
