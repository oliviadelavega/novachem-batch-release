/* ============================================================================
   NovaChem Batch Release — application logic (vanilla JS, no build step)
   ========================================================================== */

/* ---- icons (inline SVG) --------------------------------------------------- */
const I = {
  grid:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  list:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  check2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  info:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg>',
  plus:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  x:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  globe:  '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"/></svg>',
  alert:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  check:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>',
  send:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
  back:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a6 6 0 0 1 0 12h-3"/></svg>',
  flag:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/></svg>',
  ban:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  clock:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  doc:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
};

const STATUS_LABEL = {
  in_progress: "In Progress",
  pending_qa:  "Pending QA",
  released:    "Released",
  rejected:    "Rejected",
  sent_back:   "Sent Back",
};
const STATUS_COLOR = {
  in_progress: getCSS("--c-progress"),
  pending_qa:  getCSS("--c-pending"),
  released:    getCSS("--c-released"),
  rejected:    getCSS("--c-rejected"),
  sent_back:   getCSS("--c-sentback"),
};
function getCSS(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }

/* ---- state ---------------------------------------------------------------- */
const state = {
  role: "operator",        // operator | qa | pm
  view: "dashboard",       // dashboard | batches | qa | about
  batches: SEED_BATCHES.map(b => ({ ...b })),
  selected: null,          // batch id for drawer
  drawer: null,            // null | 'detail' | 'new'
  filters: { line: "all", series: "all", days: "all", status: "all" },
  newForm: null,
  resultDraft: null,       // { batchId, values:{} }
  toasts: [],
};

/* default landing view per role */
const ROLE_HOME = { operator: "batches", qa: "qa", pm: "dashboard", auditor: "audit" };

/* ---- utilities ------------------------------------------------------------ */
const $ = sel => document.querySelector(sel);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
function fmtDate(d) { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }); }
function fmtDateTime(d) { return new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); }
function initials(name) { return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase(); }
function batchOOSCount(b) {
  return Object.entries(b.results || {}).filter(([p, v]) => isOOS(b.productCode, p, v)).length;
}
function hasResults(b) { return b.results && Object.keys(b.results).length > 0; }
function getBatch(id) { return state.batches.find(b => b.id === id); }
/* next sequential batch number for a line — scans existing batches so we never
   collide with one that's already in the log (format [YEAR]-[LINE]-[SEQ]). */
function nextBatchNo(line) {
  const yr = new Date().getFullYear();
  const seqs = state.batches
    .filter(b => b.line === line)
    .map(b => { const m = /(\d+)\s*$/.exec(b.batchNo); return m ? Number(m[1]) : 0; })
    .filter(n => n > 0);
  const next = (seqs.length ? Math.max(...seqs) : 150) + 1;
  return `${yr}-${line}-${String(next).padStart(4, "0")}`;
}

/* ---- toasts --------------------------------------------------------------- */
function toast(title, msg, kind) {
  const id = "t" + Math.random().toString(36).slice(2);
  state.toasts.push({ id, title, msg, kind: kind || "blue" });
  renderToasts();
  setTimeout(() => { state.toasts = state.toasts.filter(t => t.id !== id); renderToasts(); }, 4800);
}
function renderToasts() {
  const ic = { green: I.check2, amber: I.alert, blue: I.info };
  $("#toasts").innerHTML = state.toasts.map(t => `
    <div class="toast ${t.kind}">
      <span class="ic">${ic[t.kind] || I.info}</span>
      <div class="t-body"><b>${esc(t.title)}</b><span>${esc(t.msg)}</span></div>
    </div>`).join("");
}

/* ---- audit ---------------------------------------------------------------- */
function logEvent(b, action, note) {
  const u = USERS[state.role];
  const roleName = state.role === "operator" ? "Operator"
    : state.role === "qa" ? "QA Reviewer"
    : state.role === "pm" ? "Production Manager"
    : "Auditor";
  b.audit.push({ at: new Date(), user: u.name, role: roleName, action, note: note || "" });
}

/* ====================================================================== */
/*  RENDER                                                                 */
/* ====================================================================== */
function render() {
  renderSidebar();
  renderTopbar();
  const map = { dashboard: viewDashboard, batches: viewBatches, qa: viewQA, audit: viewAudit, about: viewAbout };
  $("#content").innerHTML = (map[state.view] || viewDashboard)();
  renderDrawer();
}

/* ---- sidebar -------------------------------------------------------------- */
function renderSidebar() {
  const pendingCount = state.batches.filter(b => b.status === "pending_qa").length;
  const holdCount = state.batches.filter(b => b.hold && b.status !== "released" && b.status !== "rejected").length;
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: I.grid },
    { id: "batches",   label: "Batch Log", icon: I.list },
    { id: "qa",        label: "QA Review", icon: I.check2, badge: pendingCount || null },
    { id: "audit",     label: "Audit Trail", icon: I.shield },
    { id: "about",     label: "Scope & Assumptions", icon: I.info },
  ];
  const u = USERS[state.role];
  $("#sidebar").innerHTML = `
    <div class="brand">
      <div class="logo">${I.globe}</div>
      <div class="name">Worldover<small>Batch Release · NovaChem</small></div>
    </div>
    <div class="nav-label">Workspace</div>
    <nav class="nav">
      ${nav.map(n => `
        <button class="nav-item ${state.view === n.id ? "active" : ""}" data-act="view" data-view="${n.id}">
          ${n.icon}<span>${n.label}</span>
          ${n.badge ? `<span class="badge">${n.badge}</span>` : ""}
        </button>`).join("")}
    </nav>
    <div class="sidebar-foot">
      <div class="role-switch-label">Viewing as ${holdCount ? `· <span style="color:#f3a76a">${holdCount} hold${holdCount>1?"s":""}</span>` : ""}</div>
      <div class="role-tabs">
        <button class="role-tab ${state.role==="operator"?"active":""}" data-act="role" data-role="operator">Operator</button>
        <button class="role-tab ${state.role==="qa"?"active":""}" data-act="role" data-role="qa">QA</button>
        <button class="role-tab ${state.role==="pm"?"active":""}" data-act="role" data-role="pm">Prod. Mgr</button>
        <button class="role-tab ${state.role==="auditor"?"active":""}" data-act="role" data-role="auditor">Auditor</button>
      </div>
      <div class="role-user">
        <div class="avatar">${initials(u.name)}</div>
        <div class="meta"><b>${esc(u.name)}</b><span>${esc(u.role)}</span></div>
      </div>
    </div>`;
}

/* ---- topbar --------------------------------------------------------------- */
function renderTopbar() {
  const titles = {
    dashboard: ["Release Dashboard", "Status of every batch, at a glance — no email chasing."],
    batches:   ["Batch Log", "Log batches off the line and submit them for QA review."],
    qa:        ["QA Review", "Review pending batches. Release, reject, or send back."],
    audit:     ["Audit Trail", "Every batch event, timestamped and attributed — the ISO surveillance-audit record."],
    about:     ["Scope & Assumptions", "What we built for Phase 1 — and what we deliberately parked."],
  };
  const [t, s] = titles[state.view] || titles.dashboard;
  let action = "";
  if (state.view === "batches" && state.role === "operator")
    action = `<button class="btn primary" data-act="new-batch">${I.plus} New Batch</button>`;
  $("#topbar").innerHTML = `
    <div><h1>${t}</h1><div class="sub">${s}</div></div>
    <div class="spacer"></div>
    ${action}`;
}

/* ====================================================================== */
/*  DASHBOARD                                                              */
/* ====================================================================== */
function applyFilters(list) {
  const f = state.filters;
  return list.filter(b => {
    if (f.line !== "all" && b.line !== f.line) return false;
    if (f.series !== "all" && !b.productCode.startsWith(f.series.slice(0, 4))) return false;
    if (f.status !== "all" && b.status !== f.status) return false;
    if (f.days !== "all") {
      const cut = new Date(); cut.setDate(cut.getDate() - Number(f.days));
      if (new Date(b.productionDate) < cut) return false;
    }
    return true;
  });
}

function viewDashboard() {
  const all = applyFilters(state.batches);
  const count = s => all.filter(b => b.status === s).length;
  const holds = all.filter(b => b.hold && b.status !== "released" && b.status !== "rejected");
  const releasedYield = all.filter(b => b.status === "released").reduce((a, b) => a + (b.yieldKg || 0), 0);

  const segs = [
    { s: "in_progress", n: count("in_progress") },
    { s: "pending_qa",  n: count("pending_qa") },
    { s: "released",    n: count("released") },
    { s: "rejected",    n: count("rejected") },
    { s: "sent_back",   n: count("sent_back") },
  ];
  const total = all.length || 1;

  const holdBanner = holds.length ? `
    <div class="banner danger">
      ${I.alert}
      <div><b>${holds.length} batch${holds.length>1?"es":""} on hold need${holds.length>1?"":"s"} attention.</b>
      ${holds.map(b => `${esc(b.batchNo)} (${esc(b.productCode)})`).join(", ")}.
      ${state.role === "pm" ? "You were notified when each hold was raised." : "Production Manager has been notified."}</div>
    </div>` : "";

  return `
    ${holdBanner}
    <div class="kpi-grid">
      ${kpi("In Progress", count("in_progress"), "drafts being filled in", "--c-progress")}
      ${kpi("Pending QA", count("pending_qa"), "awaiting review", "--c-pending")}
      ${kpi("Released", count("released"), `${releasedYield.toLocaleString()} kg to finished goods`, "--c-released")}
      ${kpi("Rejected", count("rejected"), count("rejected") ? "quarantined — see audit trail" : "none in view", "--c-rejected")}
    </div>

    <div class="card" style="padding:18px 20px; margin-bottom:22px;">
      <div class="section-head" style="margin:0 0 8px;">
        <h2>Batch status breakdown</h2><div class="spacer"></div>
        <span class="muted">${all.length} batches in view</span>
      </div>
      <div class="statusbar">
        ${segs.filter(x=>x.n).map(x => `<span style="width:${x.n/total*100}%; background:${STATUS_COLOR[x.s]}"></span>`).join("")}
      </div>
      <div class="legend">
        ${segs.map(x => `<div class="li"><span class="sw" style="background:${STATUS_COLOR[x.s]}"></span>${STATUS_LABEL[x.s]} <b>${x.n}</b></div>`).join("")}
      </div>
    </div>

    ${filterBar(true)}

    <div class="card table-wrap">
      ${batchTable(all, true)}
    </div>`;
}

function kpi(label, val, sub, colorVar) {
  return `<div class="kpi">
    <div class="k-top"><span class="dot" style="background:${getCSS(colorVar)}"></span>${label}</div>
    <div class="k-val">${val}</div><div class="k-sub">${sub}</div>
  </div>`;
}
function kpiAlert(label, val, sub, alert) {
  return `<div class="kpi ${alert ? "alert" : ""}">
    <div class="k-top"><span class="dot" style="background:${getCSS("--c-hold")}"></span>${label}</div>
    <div class="k-val" style="${alert?`color:${getCSS("--c-hold")}`:""}">${val}</div><div class="k-sub">${sub}</div>
  </div>`;
}

/* ---- filter bar ----------------------------------------------------------- */
function filterBar(withStatus) {
  const f = state.filters;
  const opt = (val, cur, label) => `<option value="${val}" ${cur===val?"selected":""}>${label}</option>`;
  return `<div class="filters">
    <div class="field"><label>Product line</label>
      <select data-act="filter" data-key="line">
        ${opt("all", f.line, "All lines")}${LINES.map(l => opt(l, f.line, l)).join("")}
      </select></div>
    <div class="field"><label>Product series</label>
      <select data-act="filter" data-key="series">
        ${opt("all", f.series, "All series")}
        ${["NC-400","NC-700","NC-900"].map(s => opt(s, f.series, s + " series")).join("")}
      </select></div>
    <div class="field"><label>Date range</label>
      <select data-act="filter" data-key="days">
        ${opt("all", f.days, "All time")}${opt("3", f.days, "Last 3 days")}${opt("7", f.days, "Last 7 days")}${opt("14", f.days, "Last 14 days")}
      </select></div>
    ${withStatus ? `<div class="field"><label>Status</label>
      <select data-act="filter" data-key="status">
        ${opt("all", f.status, "All statuses")}
        ${Object.keys(STATUS_LABEL).map(s => opt(s, f.status, STATUS_LABEL[s])).join("")}
      </select></div>` : ""}
    <button class="btn ghost sm" data-act="clear-filter">Clear</button>
  </div>`;
}

/* ---- batch table ---------------------------------------------------------- */
function batchTable(list, showLine) {
  if (!list.length) return `<div class="empty">${I.list}<b>No batches match these filters.</b><span>Try clearing the filters.</span></div>`;
  const sorted = [...list].sort((a, b) => new Date(b.productionDate) - new Date(a.productionDate));
  return `<table class="data"><thead><tr>
    <th>Batch No.</th><th>Product</th>${showLine?"<th>Line</th>":""}<th>Prod. date</th>
    <th>Operator</th><th>Results</th><th>Status</th>
  </tr></thead><tbody>
    ${sorted.map(b => {
      const oos = batchOOSCount(b);
      const prod = PRODUCT_BY_CODE[b.productCode];
      let resCell = `<span class="muted">—</span>`;
      if (oos) resCell = `<span class="tag oos">${I.alert} ${oos} OOS</span>`;
      else if (hasResults(b)) resCell = `<span class="mini-ok">${I.check} In spec</span>`;
      else if (b.status === "in_progress") resCell = `<span class="tag draft">Draft</span>`;
      return `<tr data-act="open" data-id="${b.id}">
        <td><span class="batch-no">${esc(b.batchNo)}</span></td>
        <td class="cell-prod">${esc(b.productCode)}<small>${esc(prod ? prod.name : "")}</small></td>
        ${showLine?`<td class="tnum">${esc(b.line)}</td>`:""}
        <td class="tnum">${fmtDate(b.productionDate)}</td>
        <td>${esc(b.operator)}</td>
        <td>${resCell}</td>
        <td>${statusPill(b)}</td>
      </tr>`;
    }).join("")}
  </tbody></table>`;
}

function statusPill(b) {
  let html = `<span class="pill ${b.status}">${STATUS_LABEL[b.status]}</span>`;
  if (b.hold && b.status !== "released" && b.status !== "rejected")
    html += ` <span class="tag hold">${I.flag} HOLD</span>`;
  return html;
}

/* ====================================================================== */
/*  BATCH LOG                                                              */
/* ====================================================================== */
function viewBatches() {
  const all = applyFilters(state.batches);
  const intro = state.role === "operator"
    ? `<div class="banner info">${I.info}<div>You're logged in as <b>Mike Tanner (Operator)</b>. You can create batches, enter test results and submit for QA — but you <b>cannot approve your own batches</b>. That's QA's job (role-based permissions).</div></div>`
    : state.role === "auditor"
    ? `<div class="banner ok">${I.shield}<div>Read-only <b>auditor</b> view. Open any batch to inspect its full record and audit trail — nothing here can be edited or actioned from this role.</div></div>`
    : `<div class="banner info">${I.info}<div>Viewing the full batch log. Switch to the <b>Operator</b> role to create a new batch.</div></div>`;
  return `${intro}${filterBar(true)}<div class="card table-wrap">${batchTable(all, true)}</div>`;
}

/* ====================================================================== */
/*  QA REVIEW                                                              */
/* ====================================================================== */
function viewQA() {
  const pending = state.batches.filter(b => b.status === "pending_qa")
    .sort((a, b) => {
      const pa = PRODUCT_BY_CODE[a.productCode], pb = PRODUCT_BY_CODE[b.productCode];
      const prio = (pa && pa.priority === "High" ? 0 : 1) - (pb && pb.priority === "High" ? 0 : 1);
      if (prio !== 0) return prio;
      return new Date(a.productionDate) - new Date(b.productionDate);
    });
  const recent = state.batches.filter(b => ["released","rejected","sent_back"].includes(b.status))
    .sort((a,b)=> new Date(lastEvent(b).at) - new Date(lastEvent(a).at)).slice(0, 6);

  const roleNote = state.role !== "qa"
    ? `<div class="banner warn">${I.shield}<div>You're viewing QA Review as <b>${esc(USERS[state.role].name)}</b>. Approve / reject actions are only available in the <b>QA</b> role.</div></div>`
    : "";

  const queue = pending.length
    ? `<div class="card table-wrap">${qaTable(pending)}</div>`
    : `<div class="card"><div class="empty">${I.check2}<b>Queue is clear.</b><span>No batches are awaiting QA review.</span></div></div>`;

  return `
    ${roleNote}
    <div class="section-head"><h2>Awaiting review</h2>
      <span class="tag prio">${I.clock} ${pending.length} pending</span>
      <div class="spacer"></div>
      <span class="muted">NC-700 (high priority · 24h hold time) sorted first</span>
    </div>
    ${queue}
    <div class="section-head" style="margin-top:28px;"><h2>Recently dispositioned</h2></div>
    <div class="card table-wrap">${recent.length ? qaTable(recent) : `<div class="empty">${I.doc}<b>Nothing dispositioned yet.</b></div>`}</div>`;
}

function lastEvent(b) { return b.audit[b.audit.length - 1]; }

function qaTable(list) {
  return `<table class="data"><thead><tr>
    <th>Batch No.</th><th>Product</th><th>Line</th><th>Results</th><th>Submitted</th><th>Status</th><th></th>
  </tr></thead><tbody>
    ${list.map(b => {
      const oos = batchOOSCount(b);
      const prod = PRODUCT_BY_CODE[b.productCode];
      const sub = b.audit.find(e => e.action === "Submitted for QA");
      let resCell = hasResults(b)
        ? (oos ? `<span class="tag oos">${I.alert} ${oos} OOS</span>` : `<span class="mini-ok">${I.check} In spec</span>`)
        : `<span class="muted">no results</span>`;
      return `<tr data-act="open" data-id="${b.id}">
        <td><span class="batch-no">${esc(b.batchNo)}</span>${prod && prod.priority==="High" ? ` <span class="tag prio">HIGH</span>`:""}</td>
        <td class="cell-prod">${esc(b.productCode)}<small>${esc(prod?prod.name:"")}</small></td>
        <td class="tnum">${esc(b.line)}</td>
        <td>${resCell}</td>
        <td class="tnum">${sub ? fmtDate(sub.at) : "—"}</td>
        <td>${statusPill(b)}</td>
        <td><button class="btn sm" data-act="open" data-id="${b.id}">Review</button></td>
      </tr>`;
    }).join("")}
  </tbody></table>`;
}

/* ====================================================================== */
/*  AUDIT TRAIL — consolidated, read-only event log (the ISO view)        */
/* ====================================================================== */
function viewAudit() {
  // scope batches by the shared filters, then flatten every audit event
  const scoped = applyFilters(state.batches);
  const events = [];
  scoped.forEach(b => (b.audit || []).forEach(e => events.push({ b, e })));
  events.sort((a, z) => new Date(z.e.at) - new Date(a.e.at));

  const tally = pred => events.filter(pred).length;
  const releases = tally(x => x.e.action.startsWith("Released"));
  const rejects  = tally(x => x.e.action.startsWith("Rejected"));
  const holds    = tally(x => /hold/i.test(x.e.action) && !/lifted/i.test(x.e.action));
  const sentback = tally(x => x.e.action.startsWith("Sent back"));

  const roleNote = state.role === "auditor"
    ? `<div class="banner ok">${I.shield}<div>You're signed in as <b>${esc(USERS.auditor.name)} — ISO Auditor (read-only)</b>. You can open every batch and see its complete, timestamped history, but you can't create, edit, or disposition anything. This is exactly the view we'd hand a surveillance auditor.</div></div>`
    : `<div class="banner info">${I.shield}<div>The consolidated audit trail — every event across every batch in one place, timestamped and attributed. This is the direct answer to the last audit's finding on the batch-record trail. A dedicated <b>Auditor</b> role (read-only) opens straight to this screen.</div></div>`;

  const rows = events.map(({ b, e }) => {
    const cls = e.role === "System" ? "sys"
      : e.action.startsWith("Released") ? "rel"
      : (e.action.startsWith("Rejected") || (/hold/i.test(e.action) && !/lifted/i.test(e.action))) ? "rej" : "";
    return `<tr data-act="open" data-id="${b.id}">
      <td class="tnum" style="white-space:nowrap">${fmtDateTime(e.at)}</td>
      <td><span class="batch-no">${esc(b.batchNo)}</span><small style="display:block;color:var(--ink-3);font-weight:500">${esc(b.productCode)} · Line ${esc(b.line)}</small></td>
      <td><span class="audit-act ${cls}">${esc(e.action)}</span>${e.note ? `<div class="tl-note" style="font-style:normal;margin-top:2px">${esc(e.note)}</div>` : ""}</td>
      <td>${esc(e.user)}</td>
      <td><span class="muted">${esc(e.role)}</span></td>
    </tr>`;
  }).join("");

  return `
    ${roleNote}
    <div class="kpi-grid kpi-5">
      ${kpi("Events logged", events.length, "across batches in view", "--brand")}
      ${kpi("Released", releases, "CoA issued", "--c-released")}
      ${kpi("Rejected", rejects, "quarantined", "--c-rejected")}
      ${kpiAlert("Holds raised", holds, "OOS investigations", holds>0)}
      ${kpi("Sent back", sentback, "returned to operator", "--c-sentback")}
    </div>

    <div class="section-head"><h2>Consolidated event log</h2>
      <div class="spacer"></div>
      <span class="muted">${events.length} event${events.length===1?"":"s"} · newest first</span>
      <button class="btn sm" data-act="export-audit">${I.doc} Export for auditor</button>
    </div>
    ${filterBar(true)}
    <div class="card table-wrap">
      ${events.length ? `<table class="data audit-table"><thead><tr>
        <th>Timestamp</th><th>Batch</th><th>Event</th><th>User</th><th>Role</th>
      </tr></thead><tbody>${rows}</tbody></table>`
      : `<div class="empty">${I.doc}<b>No events match these filters.</b><span>Try clearing the filters.</span></div>`}
    </div>`;
}

/* ====================================================================== */
/*  DRAWER — batch detail + new batch + result entry                       */
/* ====================================================================== */
function renderDrawer() {
  const host = $("#drawer-host");
  if (!state.drawer) { host.innerHTML = ""; return; }
  let inner = "";
  if (state.drawer === "new") inner = newBatchDrawer();
  else if (state.drawer === "detail") inner = detailDrawer();
  host.innerHTML = `<div class="scrim" data-act="close-drawer"></div><aside class="drawer">${inner}</aside>`;
}

/* ---- batch detail --------------------------------------------------------- */
function detailDrawer() {
  const b = getBatch(state.selected);
  if (!b) return "";
  const prod = PRODUCT_BY_CODE[b.productCode];
  const oos = batchOOSCount(b);
  const editingResults = state.resultDraft && state.resultDraft.batchId === b.id;

  return `
    <div class="drawer-head">
      <div>
        <div class="drawer-title">${esc(b.batchNo)} ${statusPill(b)}</div>
        <div class="drawer-meta">${esc(b.productCode)} · ${esc(prod?prod.name:"")} · Line ${esc(b.line)} · ${fmtDate(b.productionDate)}</div>
      </div>
      <button class="btn ghost x" data-act="close-drawer">${I.x}</button>
    </div>
    <div class="drawer-body">
      ${detailBanners(b, oos)}

      <div class="detail-block">
        <h3>${I.doc} Batch details</h3>
        <dl class="kv">
          <dt>Product code</dt><dd>${esc(b.productCode)}</dd>
          <dt>Production line</dt><dd>${esc(b.line)}</dd>
          <dt>Production date</dt><dd>${fmtDate(b.productionDate)}</dd>
          <dt>Operator</dt><dd>${esc(b.operator)}</dd>
          <dt>Yield</dt><dd>${b.yieldKg ? b.yieldKg.toLocaleString() + " kg" : "<span class='muted'>not recorded</span>"}</dd>
          <dt>Supervisor sign-off</dt><dd>${requiresCountersign(b.productCode)
            ? (b.supervisorSignoff ? "✓ Obtained (required for "+PRODUCT_BY_CODE[b.productCode].series+" series)" : "<span style='color:var(--c-rejected)'>✗ Missing — required for "+PRODUCT_BY_CODE[b.productCode].series+" series</span>")
            : "<span class='muted'>Not required</span>"}</dd>
        </dl>
      </div>

      ${editingResults ? resultEntryForm(b) : resultsBlock(b, oos)}

      <div class="detail-block">
        <h3>${I.clock} Audit trail <span class="muted" style="font-weight:600; text-transform:none; letter-spacing:0;">— the ISO-ready record</span></h3>
        <ul class="timeline">
          ${b.audit.map(e => {
            const cls = e.role === "System" ? "sys" : e.action.startsWith("Released") ? "rel" : (e.action.startsWith("Rejected")||e.action.startsWith("Placed on hold")) ? "rej" : "";
            return `<li class="${cls}">
              <div class="tl-action">${esc(e.action)}</div>
              <div class="tl-meta">${esc(e.user)} · ${esc(e.role)} · ${fmtDateTime(e.at)}</div>
              ${e.note ? `<div class="tl-note">"${esc(e.note)}"</div>` : ""}
            </li>`;
          }).join("")}
        </ul>
      </div>
    </div>
    <div class="drawer-foot">${detailActions(b, oos, editingResults)}</div>`;
}

function detailBanners(b, oos) {
  let out = "";
  if (b.hold && b.status !== "rejected" && b.status !== "released")
    out += `<div class="banner danger">${I.flag}<div><b>This batch is ON HOLD.</b> ${esc(b.holdReason || "Resolve the hold before disposition.")} Per SOP §5, an OOS investigation (QMS-F-016) is required before release.</div></div>`;
  if (oos && !b.hold)
    out += `<div class="banner warn">${I.alert}<div><b>${oos} out-of-spec result${oos>1?"s":""}.</b> This batch cannot be released until the OOS is investigated.</div></div>`;
  if (b.status === "rejected")
    out += `<div class="banner danger">${I.ban}<div><b>Rejected.</b> ${esc(b.rejectionNote || "")}</div></div>`;
  if (b.status === "sent_back")
    out += `<div class="banner warn">${I.back}<div><b>Sent back to operator.</b> ${esc(b.sentBackNote || "")}</div></div>`;
  if (b.status === "released")
    out += `<div class="banner ok">${I.check}<div><b>Released to finished goods.</b> Certificate of Analysis issued. Batch record archived.</div></div>`;
  return out;
}

function resultsBlock(b, oos) {
  const prod = PRODUCT_BY_CODE[b.productCode];
  if (!hasResults(b)) {
    return `<div class="detail-block"><h3>${I.check2} Test results</h3>
      <div class="empty" style="padding:24px;">${I.doc}<b>No results entered yet.</b>
      <span>Test against Appendix 1 spec limits.</span></div></div>`;
  }
  return `<div class="detail-block">
    <h3>${I.check2} Test results <span class="muted" style="font-weight:600;text-transform:none;letter-spacing:0;">— vs Appendix 1 spec limits</span></h3>
    <table class="results-table"><thead><tr><th>Parameter</th><th>Result</th><th>Spec limit</th><th></th></tr></thead><tbody>
      ${prod.specs.map(s => {
        const v = b.results[s.param];
        if (v == null) return "";
        const bad = isOOS(b.productCode, s.param, v);
        return `<tr class="${bad?"oos-row":""}">
          <td>${esc(s.param)}${s.note?` <span title="${esc(s.note)}" style="cursor:help">⚠</span>`:""}</td>
          <td class="val">${esc(v)} <span class="muted" style="font-weight:500">${esc(s.unit)}</span></td>
          <td class="spec">${s.min}–${s.max} ${esc(s.unit)}</td>
          <td>${bad ? `<span class="mini-oos">${I.alert} OOS</span>` : `<span class="mini-ok">${I.check}</span>`}</td>
        </tr>`;
      }).join("")}
    </tbody></table>
    <div style="font-size:12px;color:var(--ink-3);margin-top:8px;">Results entered by ${esc(b.resultsBy || "—")}.</div>
  </div>`;
}

/* in-drawer result entry form (operator / qa lab) */
function resultEntryForm(b) {
  const prod = PRODUCT_BY_CODE[b.productCode];
  const draft = state.resultDraft.values;
  return `<div class="detail-block">
    <h3>${I.check2} Enter test results</h3>
    <div class="banner info" style="margin-bottom:14px;">${I.info}<div>Values are checked against Appendix 1 the moment you type. Anything out of spec turns <b>red</b> automatically — it can't slip through.</div></div>
    <div class="form-grid">
      ${prod.specs.map(s => {
        const v = draft[s.param] ?? "";
        const bad = v !== "" && isOOS(b.productCode, s.param, v);
        const ok = v !== "" && !bad;
        return `<div class="field ${bad?"oos":ok?"ok":""}">
          <label>${esc(s.param)} <span class="muted">(${s.min}–${s.max} ${esc(s.unit)})</span></label>
          <input type="number" step="any" data-act="result-input" data-param="${esc(s.param)}" value="${esc(v)}" placeholder="enter value">
          ${bad?`<span class="mini-oos">${I.alert} Out of spec</span>`:ok?`<span class="mini-ok">${I.check} In spec</span>`:""}
        </div>`;
      }).join("")}
    </div>
  </div>`;
}

function detailActions(b, oos, editing) {
  const isOp = state.role === "operator";
  const isQA = state.role === "qa";

  if (state.role === "auditor")
    return `<span class="muted" style="align-self:center">${I.shield} Read-only auditor view — the full, timestamped audit trail is shown above. No actions are available in this role.</span>`;

  if (editing) {
    const draft = state.resultDraft.values;
    const complete = PRODUCT_BY_CODE[b.productCode].specs.every(s => (draft[s.param] ?? "") !== "");
    return `<button class="btn primary" data-act="save-results" ${complete?"":"disabled"}>${I.check} Save results</button>
            <button class="btn ghost" data-act="cancel-results">Cancel</button>
            ${complete?"":`<span class="muted" style="align-self:center">Fill all parameters to save</span>`}`;
  }

  // Operator actions
  if (isOp && (b.status === "in_progress" || b.status === "sent_back")) {
    let btns = `<button class="btn" data-act="enter-results">${I.check2} ${hasResults(b)?"Edit results":"Enter test results"}</button>`;
    const canSubmit = hasResults(b) && b.yieldKg > 0 && (!requiresCountersign(b.productCode) || b.supervisorSignoff);
    btns += `<button class="btn primary" data-act="submit-qa" ${canSubmit?"":"disabled"}>${I.send} Submit for QA</button>`;
    if (!canSubmit) {
      const reasons = [];
      if (!hasResults(b)) reasons.push("enter results");
      if (!b.yieldKg) reasons.push("record yield");
      if (requiresCountersign(b.productCode) && !b.supervisorSignoff) reasons.push("supervisor sign-off");
      btns += `<span class="muted" style="align-self:center">Need: ${reasons.join(", ")}</span>`;
    }
    return btns;
  }

  // QA actions
  if (isQA && b.status === "pending_qa") {
    const sameUser = b.resultsBy && b.resultsBy.includes(USERS.qa.name);
    const blockedByOOS = oos > 0 || b.hold;
    let segWarn = sameUser
      ? `<div style="flex-basis:100%;"><div class="banner warn" style="margin:0 0 4px;">${I.shield}<div><b>Segregation of duties:</b> you also entered these results. SOP requires a different reviewer. <span class="muted">(Phase 1: flagged, not hard-blocked.)</span></div></div></div>`
      : "";
    return `${segWarn}
      <button class="btn success" data-act="release" ${blockedByOOS?"disabled":""}>${I.check} Release</button>
      <button class="btn danger" data-act="reject">${I.ban} Reject…</button>
      <button class="btn ghost" data-act="send-back">${I.back} Send back…</button>
      ${!b.hold ? `<button class="btn warn" data-act="hold">${I.flag} Place on hold</button>` : `<button class="btn ghost" data-act="release-hold">Lift hold</button>`}
      ${blockedByOOS?`<span class="muted" style="align-self:center;flex-basis:100%">Release blocked — OOS must be investigated (SOP §5) before this batch can go to finished goods.</span>`:""}`;
  }

  // Read-only states / other roles
  if (b.status === "pending_qa" && !isQA)
    return `<span class="muted" style="align-self:center">Switch to the <b>QA</b> role to action this batch.</span>`;
  return `<button class="btn ghost" data-act="close-drawer">Close</button>`;
}

/* ---- new batch drawer ----------------------------------------------------- */
function newBatchDrawer() {
  const f = state.newForm;
  const needCounter = requiresCountersign(f.productCode);
  return `
    <div class="drawer-head">
      <div><div class="drawer-title">New batch</div>
      <div class="drawer-meta">Log a batch as it comes off the line. Save as draft any time.</div></div>
      <button class="btn ghost x" data-act="close-drawer">${I.x}</button>
    </div>
    <div class="drawer-body">
      <div class="banner info">${I.info}<div>Kept deliberately short — Mike (operator) pushed back on complex forms. Five fields, then back to the line.</div></div>
      <div class="form-grid">
        <div class="field full"><label>Batch number</label>
          <input data-act="nf" data-key="batchNo" value="${esc(f.batchNo)}" placeholder="${new Date().getFullYear()}-L2-0151">
          <span class="muted" style="font-size:11.5px">Format: [YEAR]-[LINE]-[SEQ]</span></div>
        <div class="field"><label>Product code</label>
          <select data-act="nf" data-key="productCode">
            ${PRODUCTS.map(p => `<option value="${p.code}" ${f.productCode===p.code?"selected":""}>${p.code} — ${p.name}</option>`).join("")}
          </select></div>
        <div class="field"><label>Production line</label>
          <select data-act="nf" data-key="line">
            ${LINES.map(l => `<option value="${l}" ${f.line===l?"selected":""}>${l}</option>`).join("")}
          </select></div>
        <div class="field"><label>Production date</label>
          <input type="date" data-act="nf" data-key="productionDate" value="${esc(f.productionDate)}"></div>
        <div class="field"><label>Operator</label>
          <input data-act="nf" data-key="operator" value="${esc(f.operator)}"></div>
        <div class="field full"><label>Yield (kg) <span class="muted">— optional at draft, required to submit</span></label>
          <input type="number" data-act="nf" data-key="yieldKg" value="${esc(f.yieldKg)}" placeholder="e.g. 1250"></div>
        ${needCounter ? `<label class="checkbox req full">
          <input type="checkbox" data-act="nf-check" data-key="supervisorSignoff" ${f.supervisorSignoff?"checked":""}>
          <span class="cb-text"><b>Supervisor sign-off obtained</b><span>Required for ${PRODUCT_BY_CODE[f.productCode].series} series (NC-700 / NC-900) per SOP §4.1(d).</span></span>
        </label>` : ""}
      </div>
    </div>
    <div class="drawer-foot">
      <button class="btn primary" data-act="create-batch" ${f.batchNo.trim()?"":"disabled"}>${I.plus} Create draft</button>
      <button class="btn ghost" data-act="close-drawer">Cancel</button>
    </div>`;
}

/* ====================================================================== */
/*  SCOPE & ASSUMPTIONS                                                     */
/* ====================================================================== */
function viewAbout() {
  const inItem = t => `<li>${I.check}<span>${t}</span></li>`;
  const outItem = t => `<li>${I.clock}<span>${t}</span></li>`;
  const assumptions = [
    ["Spec limits are a representative subset, pending sign-off", "Appendix 1 (47 codes) wasn't fully validated. We loaded 6 representative codes so OOS flagging is demoable, and surface the NC-712 viscosity conflict (LIMS 4200 vs Appendix 4500 cP) as a live data-integrity example."],
    ["Workflow modelled as 4 states + Hold overlay + Send-back", "Per Priya & Seb's thread: In Progress → Pending QA → Released / Rejected. 'Submitted' and 'Under Review' dropped as too granular. Hold is an overlay flag, not a state. Send-back added because it's a real audit-trail win."],
    ["Hold and Rejected are tracked as distinct states", "Discovery left this open ('do we track holds separately from rejections?'). We treat Hold as a recoverable overlay (OOS pending investigation, per SOP §5) and Rejected as a terminal disposition with quarantine + recorded reason — so the dashboard counts them as separate metrics."],
    ["Segregation of duties is flagged, not hard-blocked", "SOP says QA Reviewer ≠ Lab Analyst. Phase 1 shows a UI warning (gets 90% of the value); a hard block is Phase 2."],
    ["Supervisor countersign = checkbox, not a workflow step", "For NC-700/NC-900 only, as agreed in the thread. A separate approval step would be over-engineering for Phase 1."],
    ["Hold notifications are simulated in-app", "No live email/backend per the brief. We show the toast + audit entry that a real deployment would send to Phil."],
    ["Dashboard leads on batch count, yield secondary", "Phil wanted status, not volume. Yield shows on released KPI as a secondary metric — easy to promote later."],
  ];
  return `<div class="prose">
    <div class="banner info">${I.info}<div>This screen <b>is</b> the process artefact — it's how we'd walk Sandra and Phil through what we chose to build and why. Logging assumptions is part of the brief.</div></div>

    <h2>What we prioritised</h2>
    <p>Sandra's real driver is the <b>Q3 ISO surveillance audit</b> — the auditor flagged the batch-record trail last time. So the spine of this app is a complete, timestamped <b>audit trail</b> on every batch, plus the core release workflow. Everything that didn't serve "demoable audit trail + clean QA flow" was parked.</p>

    <h2>Phase 1 scope</h2>
    <div class="scope-grid">
      <div class="scope-col in"><h3>${I.check} In scope — built</h3><ul>
        ${["Operator batch logging with draft mode","Test-result entry with automatic OOS flagging","QA workflow: Release / Reject / Send back","Hold overlay + Production Manager alert","Release dashboard — On Hold and Rejected surfaced as their own metrics","Consolidated audit-trail screen + read-only Auditor role","Role-based views (Operator / QA / Prod. Manager / Auditor)","Supervisor countersign for NC-700/900"].map(inItem).join("")}
      </ul></div>
      <div class="scope-col out"><h3>${I.clock} Parked — Phase 2</h3><ul>
        ${["CoA auto-generation (needs spec + ERP/SAP)","LIMS integration (v2.1 being retired; revisit at v3)","Full rework workflow","Hard-block on segregation of duties","Native mobile app (responsive web for now)","In-process check capture (temp/pH logs)"].map(outItem).join("")}
      </ul></div>
    </div>

    <h2>Assumptions made <span class="h2-sub">— where the brief was unclear or contradictory</span></h2>
    <p>The three annexes don't fully agree with each other. Rather than guess silently, we logged each judgement call so Sandra and Phil can confirm or correct it.</p>
    <div class="assume">
      ${assumptions.map((a, i) => `<div class="item"><div class="num">${i+1}</div><div><b>${esc(a[0])}</b><p class="muted">${esc(a[1])}</p></div></div>`).join("")}
    </div>

    <h2>What we'd do next <span class="h2-sub">— if we had more time or a follow-up sprint</span></h2>
    <p>None of these block the demo — they're the natural Phase&nbsp;1.5 / Phase&nbsp;2 backlog once this is in front of real users:</p>
    <div class="scope-col out next-list">
      <ul>
        ${[
          "Validate Appendix 1 with Sandra and load all 47 product codes — resolving the NC-712 viscosity conflict (LIMS 4200 vs Appendix 4500 cP) at source.",
          "Confirm the Q3 audit date to firm up the go-live timeline (still unresolved in the Slack thread).",
          "Wire real hold &amp; rejection notifications to Phil's phone — today they're simulated in-app.",
          "Design the rework disposition workflow (SOP §5.5) — currently parked.",
          "Harden segregation of duties from a UI warning into a hard block.",
          "Scope CoA auto-generation once the spec data is trustworthy (needs SAP/ERP)."
        ].map(outItem).join("")}
      </ul>
    </div>
  </div>`;
}

/* ====================================================================== */
/*  EVENT HANDLING                                                          */
/* ====================================================================== */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const act = t.dataset.act;

  switch (act) {
    case "view": state.view = t.dataset.view; state.drawer = null; state.resultDraft = null; render(); break;
    case "role":
      state.role = t.dataset.role;
      state.view = ROLE_HOME[state.role];
      state.drawer = null; state.resultDraft = null;
      render();
      toast("Switched role", `Now viewing as ${USERS[state.role].name} (${USERS[state.role].role}).`, "blue");
      break;
    case "filter": break; // handled on change
    case "clear-filter": state.filters = { line:"all", series:"all", days:"all", status:"all" }; render(); break;
    case "open": openDetail(t.dataset.id); break;
    case "close-drawer": state.drawer = null; state.resultDraft = null; render(); break;
    case "new-batch": openNewBatch(); break;
    case "create-batch": createBatch(); break;
    case "enter-results": startResultEntry(); break;
    case "save-results": saveResults(); break;
    case "cancel-results": state.resultDraft = null; render(); break;
    case "submit-qa": submitForQA(); break;
    case "release": doRelease(); break;
    case "reject": doReject(); break;
    case "send-back": doSendBack(); break;
    case "hold": doHold(); break;
    case "release-hold": doLiftHold(); break;
    case "export-audit":
      toast("Audit log exported", "Full event trail prepared as CSV/PDF for the auditor. (Simulated — a real deployment would generate the file.)", "blue");
      break;
  }
});

document.addEventListener("change", e => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  if (t.dataset.act === "filter") { state.filters[t.dataset.key] = t.value; render(); }
  if (t.dataset.act === "nf") {
    state.newForm[t.dataset.key] = t.value;
    // keep the auto-generated batch number aligned with the chosen line
    if (t.dataset.key === "line" && !state.newForm.batchNoEdited) state.newForm.batchNo = nextBatchNo(t.value);
    if (t.dataset.key === "productCode" || t.dataset.key === "line") render();
  }
  if (t.dataset.act === "nf-check") { state.newForm[t.dataset.key] = t.checked; }
});

document.addEventListener("input", e => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  if (t.dataset.act === "result-input" && state.resultDraft) {
    state.resultDraft.values[t.dataset.param] = t.value === "" ? "" : Number(t.value);
    // live re-render the form + actions, keep focus
    const param = t.dataset.param, pos = t.selectionStart;
    renderDrawer();
    const again = document.querySelector(`[data-act="result-input"][data-param="${CSS.escape(param)}"]`);
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch(_){} }
  }
  if (t.dataset.act === "nf") {
    state.newForm[t.dataset.key] = t.value;     // live-sync every keystroke so nothing is lost on re-render
    if (t.dataset.key === "batchNo") {
      state.newForm.batchNoEdited = true;       // operator took manual control of the number
      const btn = document.querySelector('[data-act="create-batch"]');
      if (btn) btn.disabled = !t.value.trim();
    }
  }
});

/* ---- actions -------------------------------------------------------------- */
function openDetail(id) { state.selected = id; state.drawer = "detail"; state.resultDraft = null; renderDrawer(); }

function openNewBatch() {
  const iso = new Date().toISOString().slice(0, 10);
  const line = "L2";
  state.newForm = {
    batchNo: nextBatchNo(line),
    productCode: "NC-712", line, productionDate: iso,
    operator: USERS.operator.name, yieldKg: "", supervisorSignoff: false,
    batchNoEdited: false,
  };
  state.drawer = "new"; renderDrawer();
}

function createBatch() {
  const f = state.newForm;
  const no = f.batchNo.trim();
  if (!no) { toast("Batch number required", "Enter a batch number before creating the draft.", "amber"); return; }
  if (state.batches.some(x => x.batchNo.toLowerCase() === no.toLowerCase())) {
    toast("Duplicate batch number", `${no} already exists in the log — batch numbers must be unique.`, "amber");
    return;
  }
  const b = {
    id: "b" + Math.random().toString(36).slice(2, 8),
    batchNo: no, productCode: f.productCode, line: f.line,
    productionDate: new Date(f.productionDate), operator: f.operator,
    supervisorSignoff: !!f.supervisorSignoff, yieldKg: Number(f.yieldKg) || 0,
    status: "in_progress", hold: false, results: {}, resultsBy: null, qaReviewer: null,
    audit: [],
  };
  logEvent(b, "Batch created", "Draft.");
  state.batches.unshift(b);
  state.drawer = "detail"; state.selected = b.id; state.view = "batches";
  render();
  toast("Batch created", `${b.batchNo} saved as a draft. Enter test results when the run completes.`, "green");
}

function startResultEntry() {
  const b = getBatch(state.selected);
  state.resultDraft = { batchId: b.id, values: { ...b.results } };
  renderDrawer();
}

function saveResults() {
  const b = getBatch(state.selected);
  b.results = { ...state.resultDraft.values };
  b.resultsBy = `${USERS[state.role].name} (${state.role==="qa"?"QA Lab":"Operator"})`;
  const oos = batchOOSCount(b);
  logEvent(b, "Test results entered", oos ? `${oos} parameter(s) flagged OUT OF SPEC.` : "All parameters in spec.");
  state.resultDraft = null;
  renderDrawer();
  if (oos) toast("Out-of-spec detected", `${oos} value(s) outside Appendix 1 limits — flagged in red. This batch can't be released until OOS is resolved.`, "amber");
  else toast("Results saved", "All parameters in spec.", "green");
}

function submitForQA() {
  const b = getBatch(state.selected);
  const oos = batchOOSCount(b);
  b.status = "pending_qa";
  logEvent(b, "Submitted for QA", oos ? "Submitted with OOS results — QA to investigate." : "");
  if (oos) {
    b.hold = true;
    b.holdReason = "Out-of-spec result on submission — auto-placed on hold pending OOS investigation.";
    logEvent({ audit: b.audit }, "Batch auto-placed ON HOLD", "Hold alert sent to Phil Burrows (Production Manager).");
    // fix the auto event author to System
    const last = b.audit[b.audit.length - 1]; last.user = "System"; last.role = "System";
    toast("Hold alert sent", `${b.batchNo} is OOS and was auto-held. Phil Burrows (Production Manager) notified.`, "amber");
  } else {
    toast("Submitted for QA", `${b.batchNo} is now in the QA queue.`, "green");
  }
  renderDrawer();
}

function doRelease() {
  const b = getBatch(state.selected);
  b.status = "released"; b.hold = false; b.qaReviewer = USERS.qa.name;
  logEvent(b, "Released", "All parameters in spec. Certificate of Analysis issued. Warehouse notified.");
  renderDrawer(); render();
  toast("Batch released", `${b.batchNo} released to finished goods. CoA issued, warehouse notified.`, "green");
}

function doReject() {
  const note = prompt("Rejection note (required) — this is recorded in the audit trail:", "");
  if (note === null) return;
  if (!note.trim()) { toast("Note required", "A rejection reason is required for the audit trail.", "amber"); return; }
  const b = getBatch(state.selected);
  b.status = "rejected"; b.hold = false; b.qaReviewer = USERS.qa.name; b.rejectionNote = note.trim();
  logEvent(b, "Rejected", note.trim());
  renderDrawer(); render();
  toast("Batch rejected", `${b.batchNo} quarantined. Production Manager & warehouse notified.`, "amber");
}

function doSendBack() {
  const note = prompt("What does the operator need to fix? (recorded in the audit trail):", "");
  if (note === null) return;
  if (!note.trim()) { toast("Note required", "Add a note so the operator knows what to correct.", "amber"); return; }
  const b = getBatch(state.selected);
  b.status = "sent_back"; b.sentBackNote = note.trim();
  logEvent(b, "Sent back to operator", note.trim());
  renderDrawer(); render();
  toast("Sent back to operator", `${b.batchNo} returned to ${b.operator} with a note.`, "blue");
}

function doHold() {
  const note = prompt("Reason for hold (recorded + notifies Production Manager):", "OOS investigation pending.");
  if (note === null) return;
  const b = getBatch(state.selected);
  b.hold = true; b.holdReason = note.trim() || "On hold.";
  logEvent(b, "Placed on hold", note.trim());
  b.audit.push({ at: new Date(), user: "System", role: "System", action: "Hold alert sent", note: "Notified Phil Burrows (Production Manager)." });
  renderDrawer(); render();
  toast("Hold alert sent", `${b.batchNo} placed on hold. Phil Burrows (Production Manager) notified.`, "amber");
}

function doLiftHold() {
  const b = getBatch(state.selected);
  b.hold = false;
  logEvent(b, "Hold lifted", "OOS investigation resolved.");
  renderDrawer(); render();
  toast("Hold lifted", `${b.batchNo} hold cleared.`, "green");
}

/* ---- boot ----------------------------------------------------------------- */
state.view = ROLE_HOME[state.role];
render();
