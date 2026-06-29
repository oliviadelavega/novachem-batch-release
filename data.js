/* ============================================================================
   NovaChem Batch Release — demo seed data
   ----------------------------------------------------------------------------
   Spec limits are a REPRESENTATIVE subset of Appendix 1 (QMS-SPE-001 Rev 12).
   Per the discovery thread, the real Appendix 1 has 47 codes and needs Sandra's
   validation before load — so these are marked "pending QA validation" in the UI.
   The NC-712 viscosity entry deliberately carries the LIMS-vs-board conflict
   (4200 vs 4500 cP) flagged by Mike Tanner, to demonstrate single-source-of-truth.
   ========================================================================== */

const PRODUCTS = [
  {
    code: "NC-412", series: "NC-400", name: "Epoxy Modifier 412",
    priority: "Standard", holdTime: 48,
    specs: [
      { param: "Viscosity",        unit: "cP",   min: 2000, max: 3000 },
      { param: "Epoxy equiv. wt.", unit: "g/eq", min: 180,  max: 195 },
      { param: "Density",          unit: "g/cm³",min: 1.10, max: 1.18 },
    ],
  },
  {
    code: "NC-455", series: "NC-400", name: "Epoxy Modifier 455",
    priority: "Standard", holdTime: 48,
    specs: [
      { param: "Viscosity",        unit: "cP",   min: 4500, max: 6000 },
      { param: "Epoxy equiv. wt.", unit: "g/eq", min: 210,  max: 230 },
      { param: "Density",          unit: "g/cm³",min: 1.12, max: 1.20 },
    ],
  },
  {
    code: "NC-712", series: "NC-700", name: "Adhesive Resin 712",
    priority: "High", holdTime: 24,
    specs: [
      { param: "Viscosity", unit: "cP", min: 3800, max: 4500,
        note: "⚠ Spec conflict: LIMS holds 4200 cP upper limit, Appendix 1 Rev 12 says 4500 cP. Pending Sandra's sign-off." },
      { param: "Solids",    unit: "%",  min: 60,   max: 65 },
      { param: "pH",        unit: "",   min: 7.5,  max: 9.0 },
    ],
  },
  {
    code: "NC-738", series: "NC-700", name: "Adhesive Resin 738",
    priority: "High", holdTime: 24,
    specs: [
      { param: "Viscosity", unit: "cP", min: 5000, max: 6500 },
      { param: "Solids",    unit: "%",  min: 58,   max: 63 },
      { param: "pH",        unit: "",   min: 7.0,  max: 8.5 },
    ],
  },
  {
    code: "NC-915", series: "NC-900", name: "Coating Additive 915",
    priority: "Standard", holdTime: 48,
    specs: [
      { param: "Viscosity",     unit: "cP", min: 800, max: 1400 },
      { param: "Non-volatile",  unit: "%",  min: 40,  max: 45 },
      { param: "pH",            unit: "",   min: 6.5, max: 8.0 },
    ],
  },
  {
    code: "NC-922", series: "NC-900", name: "Coating Additive 922",
    priority: "Standard", holdTime: 48,
    specs: [
      { param: "Viscosity",    unit: "cP", min: 1200, max: 1800 },
      { param: "Non-volatile", unit: "%",  min: 42,   max: 48 },
      { param: "pH",           unit: "",   min: 6.0,  max: 7.5 },
    ],
  },
];

const LINES = ["L1", "L2", "L3", "L4"];

const USERS = {
  operator: { name: "Mike Tanner",    role: "Lead Operator · Line 2" },
  qa:       { name: "Sandra Okafor",  role: "Head of QA" },
  pm:       { name: "Phil Burrows",   role: "Production Manager" },
  auditor:  { name: "Helen Marsh",    role: "ISO Auditor · Read-only" },
};

const PRODUCT_BY_CODE = Object.fromEntries(PRODUCTS.map(p => [p.code, p]));

/* ---- helpers -------------------------------------------------------------- */
function specFor(code, param) {
  const p = PRODUCT_BY_CODE[code];
  return p ? p.specs.find(s => s.param === param) : null;
}
function isOOS(code, param, value) {
  const s = specFor(code, param);
  if (!s || value === "" || value == null || isNaN(value)) return false;
  return Number(value) < s.min || Number(value) > s.max;
}
function requiresCountersign(code) {
  return code.startsWith("NC-7") || code.startsWith("NC-9");
}

/* ---- date helpers (relative to "today" so the demo always looks live) ----- */
function daysAgo(n, hour = 9, min = 0) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, min, 0, 0);
  return d;
}
function seq(base, line, n) {
  return `${base}-${line}-${String(n).padStart(4, "0")}`;
}

/* ---- seed batches --------------------------------------------------------- */
let _id = 0;
const nid = () => "b" + (++_id);
const YR = new Date().getFullYear();

function ev(at, user, role, action, note) { return { at, user, role, action, note: note || "" }; }

const SEED_BATCHES = [
  // 1 — RELEASED, clean
  {
    id: nid(), batchNo: seq(YR, "L1", 142), productCode: "NC-412", line: "L1",
    productionDate: daysAgo(6), operator: "Mike Tanner", supervisorSignoff: false,
    yieldKg: 1840, status: "released", hold: false,
    results: { "Viscosity": 2480, "Epoxy equiv. wt.": 188, "Density": 1.14 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: "Sandra Okafor",
    audit: [
      ev(daysAgo(6, 8, 10),  "Mike Tanner", "Operator", "Batch created"),
      ev(daysAgo(6, 16, 5),  "Mike Tanner", "Operator", "Submitted for QA"),
      ev(daysAgo(5, 9, 30),  "Dev Shah",    "QA Lab",   "Test results entered"),
      ev(daysAgo(5, 11, 15), "Sandra Okafor",  "QA Reviewer", "Released", "All parameters in spec. CoA issued."),
    ],
  },
  // 2 — RELEASED, clean
  {
    id: nid(), batchNo: seq(YR, "L3", 88), productCode: "NC-915", line: "L3",
    productionDate: daysAgo(5), operator: "Sara Idris", supervisorSignoff: true,
    yieldKg: 960, status: "released", hold: false,
    results: { "Viscosity": 1120, "Non-volatile": 43, "pH": 7.2 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: "Sandra Okafor",
    audit: [
      ev(daysAgo(5, 7, 50),  "Sara Idris", "Operator", "Batch created"),
      ev(daysAgo(5, 15, 0),  "Sara Idris", "Operator", "Submitted for QA"),
      ev(daysAgo(4, 10, 0),  "Dev Shah",   "QA Lab",   "Test results entered"),
      ev(daysAgo(4, 13, 20), "Sandra Okafor", "QA Reviewer", "Released", "In spec. Supervisor countersign on file."),
    ],
  },
  // 3 — ON HOLD, OOS (the showcase batch)
  {
    id: nid(), batchNo: seq(YR, "L2", 147), productCode: "NC-712", line: "L2",
    productionDate: daysAgo(2), operator: "Mike Tanner", supervisorSignoff: true,
    yieldKg: 1250, status: "pending_qa", hold: true,
    holdReason: "Viscosity out of spec — OOS investigation QMS-F-016 raised.",
    results: { "Viscosity": 4680, "Solids": 62, "pH": 8.1 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: null,
    audit: [
      ev(daysAgo(2, 8, 5),   "Mike Tanner", "Operator", "Batch created"),
      ev(daysAgo(2, 14, 40), "Mike Tanner", "Operator", "Submitted for QA"),
      ev(daysAgo(1, 9, 15),  "Dev Shah",    "QA Lab",   "Test results entered — viscosity flagged OOS (4680 cP vs 3800–4500)"),
      ev(daysAgo(1, 9, 16),  "System",      "System",   "Batch auto-placed ON HOLD", "Hold alert sent to Phil Burrows (Production Manager)."),
    ],
  },
  // 4 — PENDING QA, clean, awaiting review
  {
    id: nid(), batchNo: seq(YR, "L4", 51), productCode: "NC-922", line: "L4",
    productionDate: daysAgo(1), operator: "Tom Reilly", supervisorSignoff: true,
    yieldKg: 1100, status: "pending_qa", hold: false,
    results: { "Viscosity": 1510, "Non-volatile": 45, "pH": 6.8 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: null,
    audit: [
      ev(daysAgo(1, 8, 30),  "Tom Reilly", "Operator", "Batch created"),
      ev(daysAgo(1, 15, 45), "Tom Reilly", "Operator", "Submitted for QA"),
      ev(daysAgo(0, 8, 50),  "Dev Shah",   "QA Lab",   "Test results entered — all in spec"),
    ],
  },
  // 5 — PENDING QA, clean, NC-700 high priority
  {
    id: nid(), batchNo: seq(YR, "L2", 149), productCode: "NC-738", line: "L2",
    productionDate: daysAgo(1), operator: "Mike Tanner", supervisorSignoff: true,
    yieldKg: 1420, status: "pending_qa", hold: false,
    results: { "Viscosity": 5800, "Solids": 60, "pH": 7.6 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: null,
    audit: [
      ev(daysAgo(1, 9, 0),   "Mike Tanner", "Operator", "Batch created"),
      ev(daysAgo(1, 17, 10), "Mike Tanner", "Operator", "Submitted for QA"),
      ev(daysAgo(0, 9, 5),   "Dev Shah",    "QA Lab",   "Test results entered — all in spec"),
    ],
  },
  // 6 — REJECTED with note
  {
    id: nid(), batchNo: seq(YR, "L1", 140), productCode: "NC-455", line: "L1",
    productionDate: daysAgo(7), operator: "Sara Idris", supervisorSignoff: false,
    yieldKg: 780, status: "rejected", hold: false,
    results: { "Viscosity": 6320, "Epoxy equiv. wt.": 244, "Density": 1.19 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: "Sandra Okafor",
    rejectionNote: "Two parameters OOS (viscosity 6320 vs ≤6000, epoxy equiv. 244 vs ≤230). OOS confirmed on re-test. Reworked is not feasible — reject & quarantine.",
    audit: [
      ev(daysAgo(7, 8, 0),   "Sara Idris", "Operator", "Batch created"),
      ev(daysAgo(7, 16, 0),  "Sara Idris", "Operator", "Submitted for QA"),
      ev(daysAgo(6, 10, 30), "Dev Shah",   "QA Lab",   "Test results entered — 2 params OOS"),
      ev(daysAgo(6, 11, 0),  "Sandra Okafor", "QA Reviewer", "Placed on hold", "OOS investigation opened."),
      ev(daysAgo(5, 14, 0),  "Sandra Okafor", "QA Reviewer", "Rejected", "Re-test confirmed OOS. Quarantined. Warehouse notified."),
    ],
  },
  // 7 — SENT BACK to operator (incomplete record)
  {
    id: nid(), batchNo: seq(YR, "L3", 90), productCode: "NC-915", line: "L3",
    productionDate: daysAgo(2), operator: "Tom Reilly", supervisorSignoff: false,
    yieldKg: 0, status: "sent_back", hold: false,
    sentBackNote: "Yield / mass balance left blank and no supervisor countersign recorded (NC-900 requires it). Please complete and resubmit.",
    results: { "Viscosity": 1010, "Non-volatile": 41, "pH": 7.0 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: "Sandra Okafor",
    audit: [
      ev(daysAgo(2, 9, 20),  "Tom Reilly", "Operator", "Batch created"),
      ev(daysAgo(2, 15, 0),  "Tom Reilly", "Operator", "Submitted for QA"),
      ev(daysAgo(1, 10, 0),  "Dev Shah",   "QA Lab",   "Test results entered"),
      ev(daysAgo(1, 11, 30), "Sandra Okafor", "QA Reviewer", "Sent back to operator", "Incomplete record — see note."),
    ],
  },
  // 8 — IN PROGRESS (draft, no results yet)
  {
    id: nid(), batchNo: seq(YR, "L4", 53), productCode: "NC-412", line: "L4",
    productionDate: daysAgo(0), operator: "Mike Tanner", supervisorSignoff: false,
    yieldKg: 1600, status: "in_progress", hold: false,
    results: {},
    resultsBy: null, qaReviewer: null,
    audit: [
      ev(daysAgo(0, 8, 15), "Mike Tanner", "Operator", "Batch created", "Draft — awaiting end-of-run completion."),
    ],
  },
  // 9 — IN PROGRESS (draft)
  {
    id: nid(), batchNo: seq(YR, "L2", 150), productCode: "NC-712", line: "L2",
    productionDate: daysAgo(0), operator: "Mike Tanner", supervisorSignoff: false,
    yieldKg: 0, status: "in_progress", hold: false,
    results: {},
    resultsBy: null, qaReviewer: null,
    audit: [
      ev(daysAgo(0, 10, 5), "Mike Tanner", "Operator", "Batch created", "Draft."),
    ],
  },
  // 10 — RELEASED earlier in window
  {
    id: nid(), batchNo: seq(YR, "L1", 138), productCode: "NC-412", line: "L1",
    productionDate: daysAgo(9), operator: "Sara Idris", supervisorSignoff: false,
    yieldKg: 1900, status: "released", hold: false,
    results: { "Viscosity": 2210, "Epoxy equiv. wt.": 185, "Density": 1.12 },
    resultsBy: "Dev Shah (QA Lab)", qaReviewer: "Sandra Okafor",
    audit: [
      ev(daysAgo(9, 8, 0),   "Sara Idris", "Operator", "Batch created"),
      ev(daysAgo(9, 16, 0),  "Sara Idris", "Operator", "Submitted for QA"),
      ev(daysAgo(8, 10, 0),  "Dev Shah",   "QA Lab",   "Test results entered"),
      ev(daysAgo(8, 12, 0),  "Sandra Okafor", "QA Reviewer", "Released", "In spec."),
    ],
  },
];
