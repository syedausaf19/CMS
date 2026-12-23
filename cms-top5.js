/* CMS top-5 controls v24 — small / medium / large business parameters plus the
   professional checks the professional (HubSpot / Salesforce / Zoho CRM / Pipedrive /
   GoHighLevel) are judged on, calculated live from this device's CMS data:
   pipeline health + stale deals, forecast scenarios, follow-up escalation,
   ticket SLA, consent audit + auto-block list, consent-valid segment audience,
   lead-form health, data quality, customer value concentration, automation
   dry-run, role matrix, manager pack, backup / restore.
   Limits are owner settings, never prices. Cloud sync, live sending, server
   role enforcement and real payment stay Coming Soon / connection-phase —
   nothing here sends, spends or charges anything. */
(function (root) {
  "use strict";
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r2(v) { return Math.round((num(v) + Number.EPSILON) * 100) / 100; }
  function pct(part, whole) { return whole ? r2(part / whole * 100) : 0; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function today(offset) { var d = new Date(); d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function daysBetween(a, b) { var x = Date.parse(a), y = Date.parse(b);
    return (isFinite(x) && isFinite(y)) ? Math.round((y - x) / 86400000) : 0; }

  /* ---------- business size: small / medium / large parameters ---------- */
  var SIZE_PROFILES = {
    small:  { users: "1–5", customers: 2000, deals: 200, pipelines: "1–2",
              ticketsMonth: 200, followupsDay: 50, segments: "manual + basic",
              forms: "1–3", branches: "1", agencyClients: "—",
              staleDays: 14, escalateDays: 2, reviewFreq: "weekly" },
    medium: { users: "6–25", customers: 25000, deals: 2000, pipelines: "3–5",
              ticketsMonth: 2000, followupsDay: 300, segments: "saved dynamic",
              forms: "per campaign", branches: "2–5", agencyClients: "up to 10",
              staleDays: 7, escalateDays: 1, reviewFreq: "daily" },
    large:  { users: "26–100+", customers: 250000, deals: 2000, pipelines: "5+",
              ticketsMonth: 2000, followupsDay: 300, segments: "dynamic + consent/channel",
              forms: "per branch/campaign", branches: "multi-branch", agencyClients: "10+",
              staleDays: 5, escalateDays: 1, reviewFreq: "daily" }
  };
  function classifyBusiness(o) {
    o = o || {}; var score = 0;
    if (num(o.users) > 25) score += 2; else if (num(o.users) > 5) score += 1;
    if (num(o.customers) > 25000) score += 2; else if (num(o.customers) > 2000) score += 1;
    if (num(o.deals) > 2000) score += 2; else if (num(o.deals) > 200) score += 1;
    if (num(o.branches) > 5) score += 2; else if (num(o.branches) > 1) score += 1;
    return score >= 4 ? "large" : (score >= 2 ? "medium" : "small");
  }
  /* Per service, per size: [stale/alert days small, medium, large,
     review frequency small, medium, large]. Owner-changeable defaults. */
  var SERVICE_PARAMS = {
    customer360: [30, 14, 7,   "w", "d", "d"],
    pipeline:    [14, 7, 5,    "w", "d", "d"],
    deals:       [14, 7, 5,    "w", "d", "d"],
    followups:   [2, 1, 1,     "d", "d", "d"],
    tickets:     [2, 1, 1,     "d", "d", "d"],
    segments:    [30, 14, 7,   "m", "w", "w"],
    automation:  [7, 3, 1,     "w", "w", "d"],
    forms:       [30, 14, 7,   "m", "w", "w"],
    consent:     [30, 14, 7,   "m", "w", "w"],
    forecast:    [30, 7, 7,    "m", "w", "w"],
    agency:      [30, 14, 7,   "m", "w", "d"],
    team:        [90, 30, 30,  "q", "m", "m"]
  };
  var SERVICES = Object.keys(SERVICE_PARAMS);
  function serviceParams(service, size) {
    var p = SERVICE_PARAMS[service] || SERVICE_PARAMS.pipeline;
    var i = size === "large" ? 2 : (size === "medium" ? 1 : 0);
    return { service: service, size: size || "small", alertDays: p[i],
             reviewFreq: p[3 + i], profile: SIZE_PROFILES[size] || SIZE_PROFILES.small };
  }
  /* Who can do what. Display + local discipline today; server enforcement is
     connection-phase (Coming Soon) and is labelled as such in the panel. */
  function roleMatrix(size) {
    return {
      owner:  { customers: 1, deals: 1, tickets: 1, segments: 1, automation: 1, reports: 1, settings: 1 },
      admin:  { customers: 1, deals: 1, tickets: 1, segments: 1, automation: size === "small" ? 1 : 0, reports: 1, settings: 0 },
      agent:  { customers: 1, deals: 1, tickets: 1, segments: 0, automation: 0, reports: 0, settings: 0 },
      viewer: { customers: 0, deals: 0, tickets: 0, segments: 0, automation: 0, reports: 1, settings: 0 }
    };
  }

  var STAGES = ["New", "Contacted", "Qualified", "Quoted", "Negotiation", "Won", "Lost"];
  var PROB = { "New": 10, "Contacted": 25, "Qualified": 40, "Quoted": 60, "Negotiation": 75, "Won": 100, "Lost": 0 };
  function arr(db, k) { return (db && Array.isArray(db[k])) ? db[k] : []; }
  function normPhone(p) { var d = String(p || "").replace(/\D/g, "");
    if (d.indexOf("92") === 0 && d.length > 10) d = d.slice(2);
    if (d.indexOf("0") === 0) d = d.slice(1); return d; }

  /* ---------- pipeline health + stale deals ---------- */
  function pipelineHealth(db, size, now) {
    now = now || today(0);
    var staleDays = (SIZE_PROFILES[size] || SIZE_PROFILES.small).staleDays;
    var deals = arr(db, "deals"), timeline = arr(db, "timeline");
    var lastAct = {};
    timeline.forEach(function (t) { if (t.customerId && (!lastAct[t.customerId] || t.at > lastAct[t.customerId])) lastAct[t.customerId] = t.at; });
    var stages = STAGES.map(function (s) {
      var rows = deals.filter(function (d) { return d.stage === s; });
      var value = rows.reduce(function (a, d) { return a + num(d.value); }, 0);
      return { stage: s, count: rows.length, value: r2(value),
               weighted: r2(value * (PROB[s] || 0) / 100), prob: PROB[s] || 0 };
    });
    var open = deals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    var won = deals.filter(function (d) { return d.stage === "Won"; });
    var lost = deals.filter(function (d) { return d.stage === "Lost"; });
    var stale = open.filter(function (d) {
      var last = lastAct[d.customerId];
      return (d.close && d.close < now) || (last && daysBetween(last, now) > staleDays) || (!last && d.close && daysBetween(now, d.close) < 0);
    });
    var openValue = open.reduce(function (a, d) { return a + num(d.value); }, 0);
    return { stages: stages, openCount: open.length, openValue: r2(openValue),
      avgDeal: open.length ? r2(openValue / open.length) : 0,
      wonCount: won.length, lostCount: lost.length,
      wonValue: r2(won.reduce(function (a, d) { return a + num(d.value); }, 0)),
      conversion: pct(won.length, won.length + lost.length),
      staleCount: stale.length, staleValue: r2(stale.reduce(function (a, d) { return a + num(d.value); }, 0)),
      staleDays: staleDays };
  }

  /* ---------- forecast scenarios (probability-weighted) ---------- */
  function forecastScenarios(db, now) {
    now = now || today(0);
    var open = arr(db, "deals").filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    function weighted(delta) { return r2(open.reduce(function (a, d) {
      return a + num(d.value) * clamp((PROB[d.stage] || 0) + delta, 0, 100) / 100; }, 0)); }
    var month = String(now).slice(0, 7);
    var closing = open.filter(function (d) { return String(d.close || "").slice(0, 7) === month; });
    var commit = open.filter(function (d) { return (PROB[d.stage] || 0) >= 60; });
    return { conservative: weighted(-15), base: weighted(0), stretch: weighted(15),
      closingThisMonth: r2(closing.reduce(function (a, d) { return a + num(d.value) * (PROB[d.stage] || 0) / 100; }, 0)),
      closingCount: closing.length,
      commit: r2(commit.reduce(function (a, d) { return a + num(d.value) * (PROB[d.stage] || 0) / 100; }, 0)),
      commitCount: commit.length,
      overdueClose: open.filter(function (d) { return d.close && d.close < now; }).length };
  }

  /* ---------- follow-up queue + escalation ---------- */
  function followupQueue(db, size, now) {
    now = now || today(0);
    var escDays = (SIZE_PROFILES[size] || SIZE_PROFILES.small).escalateDays;
    var tasks = arr(db, "tasks");
    var open = tasks.filter(function (t) { return !t.done; });
    var overdue = open.filter(function (t) { return t.due && t.due < now; });
    return { open: open.length,
      overdue: overdue.length,
      escalate: overdue.filter(function (t) { return daysBetween(t.due, now) > escDays; }).length,
      dueToday: open.filter(function (t) { return t.due === now; }).length,
      next7: open.filter(function (t) { return t.due && t.due > now && t.due <= today(7); }).length,
      noDate: open.filter(function (t) { return !t.due; }).length,
      done: tasks.filter(function (t) { return t.done; }).length,
      completion: pct(tasks.filter(function (t) { return t.done; }).length, tasks.length),
      escalateDays: escDays };
  }

  /* ---------- ticket SLA (owner-default hours by priority) ---------- */
  var SLA_HOURS = { "Urgent": 4, "High": 8, "Medium": 24, "Low": 72 };
  function ticketSLA(db, now) {
    now = now || today(0);
    var tickets = arr(db, "tickets");
    var open = tickets.filter(function (t) { return !/resolved|closed/i.test(t.status || ""); });
    var breached = open.filter(function (t) { return t.due && t.due < now; });
    var atRisk = open.filter(function (t) { return t.due === now; });
    var byPriority = {};
    Object.keys(SLA_HOURS).forEach(function (p) {
      byPriority[p] = { slaHours: SLA_HOURS[p],
        open: open.filter(function (t) { return (t.priority || "Medium") === p; }).length };
    });
    return { total: tickets.length, open: open.length,
      resolved: tickets.length - open.length,
      resolution: pct(tickets.length - open.length, tickets.length),
      breached: breached.length, atRisk: atRisk.length, byPriority: byPriority,
      unassigned: open.filter(function (t) { return !t.assignee && !t.assignedTo; }).length };
  }

  /* ---------- consent audit: opt-in proof + auto-block ---------- */
  function consentAudit(db) {
    var customers = arr(db, "customers");
    var optin = customers.filter(function (c) { return c.optin; });
    var blocked = customers.filter(function (c) { return !c.optin; });
    var weakProof = optin.filter(function (c) { return c.source !== "consented"; });
    var bySource = {};
    customers.forEach(function (c) { var s = c.source || "uploaded";
      bySource[s] = bySource[s] || { total: 0, optin: 0 };
      bySource[s].total++; if (c.optin) bySource[s].optin++; });
    return { total: customers.length, optin: optin.length, blocked: blocked.length,
      optinRate: pct(optin.length, customers.length),
      weakProof: weakProof.length, bySource: bySource,
      sendable: optin.filter(function (c) { return normPhone(c.phone).length >= 7 || /@/.test(c.email || ""); }).length };
  }

  /* ---------- segments: consent-valid audience only ---------- */
  function matchSegment(s, c) {
    if (!s || !c) return false;
    if (s.field === "tag") return String(c.tag || "").toLowerCase().indexOf(String(s.value || "").toLowerCase()) > -1;
    if (s.field === "city") return String(c.city || "").toLowerCase() === String(s.value || "").toLowerCase();
    if (s.field === "source") return c.source === s.value;
    if (s.field === "score") return num(c.score) >= num(s.value);
    if (s.field === "optin") return !!c.optin;
    if (s.field === "value") return num(c.value) >= num(s.value);
    return false;
  }
  function segmentAudience(db) {
    var customers = arr(db, "customers");
    return arr(db, "segments").map(function (s) {
      var matched = customers.filter(function (c) { return matchSegment(s, c); });
      var sendable = matched.filter(function (c) { return c.optin; });
      return { id: s.id, name: s.name || "Segment", field: s.field, value: s.value,
        matched: matched.length, sendable: sendable.length,
        excludedOptout: matched.length - sendable.length };
    });
  }

  /* ---------- lead forms health ---------- */
  function formHealth(db) {
    var forms = arr(db, "forms"), subs = arr(db, "submissions"), customers = arr(db, "customers");
    var phones = {};
    customers.forEach(function (c) { var p = normPhone(c.phone); if (p.length >= 7) phones[p] = (phones[p] || 0) + 1; });
    return { forms: forms.length, submissions: subs.length,
      withConsentField: forms.filter(function (f) {
        return (f.fields || []).some(function (x) { return /consent|opt|permission|ijazat/i.test(x.label || ""); });
      }).length,
      duplicatePhones: Object.keys(phones).filter(function (p) { return phones[p] > 1; }).length };
  }

  /* ---------- data quality + health score ---------- */
  function dataQuality(db) {
    var customers = arr(db, "customers");
    var phones = {}, dup = 0;
    customers.forEach(function (c) { var p = normPhone(c.phone);
      if (p.length >= 7) { if (phones[p]) dup++; phones[p] = 1; } });
    var missingPhone = customers.filter(function (c) { return normPhone(c.phone).length < 7; }).length;
    var missingEmail = customers.filter(function (c) { return !/@/.test(c.email || ""); }).length;
    var missingCity = customers.filter(function (c) { return !c.city; }).length;
    var n = customers.length || 1;
    var score = Math.round(clamp(100
      - pct(missingPhone, n) * 0.4 - pct(missingEmail, n) * 0.2
      - pct(missingCity, n) * 0.15 - pct(dup, n) * 0.25, 0, 100));
    var bands = { hot: 0, warm: 0, cold: 0 };
    customers.forEach(function (c) { var s = num(c.score);
      if (s >= 70) bands.hot++; else if (s >= 40) bands.warm++; else bands.cold++; });
    return { total: customers.length, missingPhone: missingPhone, missingEmail: missingEmail,
      missingCity: missingCity, duplicates: dup, healthScore: customers.length ? score : 0, bands: bands };
  }

  /* ---------- customer value + concentration ---------- */
  function customerValue(db) {
    var customers = arr(db, "customers").slice().sort(function (a, b) { return num(b.value) - num(a.value); });
    var total = customers.reduce(function (a, c) { return a + num(c.value); }, 0);
    var top5 = customers.slice(0, 5).reduce(function (a, c) { return a + num(c.value); }, 0);
    return { totalValue: r2(total), avgValue: customers.length ? r2(total / customers.length) : 0,
      top5Share: pct(top5, total),
      vip: customers.filter(function (c) { return /vip/i.test(c.tag || ""); }).length,
      zeroValue: customers.filter(function (c) { return !num(c.value); }).length };
  }

  /* ---------- automation dry-run (counts only, sends nothing) ---------- */
  function automationDryRun(db, now) {
    now = now || today(0);
    var rules = arr(db, "rules"), runs = arr(db, "runs");
    var fq = followupQueue(db, "small", now), sla = ticketSLA(db, now);
    var stale = pipelineHealth(db, "small", now).staleCount;
    return { rules: rules.length,
      active: rules.filter(function (r) { return r.active; }).length,
      runs: runs.length,
      wouldEscalateFollowups: fq.escalate, wouldAlertTickets: sla.breached + sla.atRisk,
      wouldFlagStaleDeals: stale };
  }

  /* ---------- fast search (name / phone last-4 / email) ---------- */
  function searchCustomers(db, q) {
    q = String(q || "").trim().toLowerCase(); if (!q) return [];
    var digits = q.replace(/\D/g, "");
    return arr(db, "customers").filter(function (c) {
      if (String(c.name || "").toLowerCase().indexOf(q) > -1) return true;
      if (String(c.email || "").toLowerCase().indexOf(q) > -1) return true;
      if (digits.length >= 4 && normPhone(c.phone).slice(-digits.length) === digits) return true;
      return false;
    });
  }

  /* ---------- health score for the whole CMS ---------- */
  function healthScore(db, size, now) {
    var dq = dataQuality(db), ca = consentAudit(db), ph = pipelineHealth(db, size, now);
    var fq = followupQueue(db, size, now), sla = ticketSLA(db, now);
    var parts = [
      { key: "data", score: dq.healthScore },
      { key: "consent", score: ca.total ? Math.round(ca.optinRate) : 0 },
      { key: "pipeline", score: ph.openCount ? Math.round(clamp(100 - pct(ph.staleCount, ph.openCount), 0, 100)) : 50 },
      { key: "followups", score: fq.open ? Math.round(clamp(100 - pct(fq.overdue, fq.open), 0, 100)) : 100 },
      { key: "tickets", score: sla.open ? Math.round(clamp(100 - pct(sla.breached, sla.open), 0, 100)) : 100 }
    ];
    var total = Math.round(parts.reduce(function (a, p) { return a + p.score; }, 0) / parts.length);
    return { total: total, parts: parts };
  }

  var api = { SIZE_PROFILES: SIZE_PROFILES, SERVICE_PARAMS: SERVICE_PARAMS, SERVICES: SERVICES,
    STAGES: STAGES, PROB: PROB, SLA_HOURS: SLA_HOURS,
    classifyBusiness: classifyBusiness, serviceParams: serviceParams, roleMatrix: roleMatrix,
    pipelineHealth: pipelineHealth, forecastScenarios: forecastScenarios,
    followupQueue: followupQueue, ticketSLA: ticketSLA, consentAudit: consentAudit,
    matchSegment: matchSegment, segmentAudience: segmentAudience, formHealth: formHealth,
    dataQuality: dataQuality, customerValue: customerValue, automationDryRun: automationDryRun,
    searchCustomers: searchCustomers, healthScore: healthScore, normPhone: normPhone };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.CMSTop5 = api;

  /* ================= browser panel ================= */
  function lang() { try { return localStorage.getItem("lang") || "en"; } catch (e) { return "en"; } }
  function T(k, f) { var l = lang();
    if (l !== "en" && root.LM_LANG && root.LM_LANG[l] && root.LM_LANG[l][k]) return root.LM_LANG[l][k];
    if (root.LM_LANG && root.LM_LANG.en && root.LM_LANG.en[k]) return root.LM_LANG.en[k];
    return f; }
  function db() { try { return JSON.parse(localStorage.getItem("cms4_db") || "{}"); } catch (e) { return {}; } }
  function size() { var s = ""; try { s = localStorage.getItem("cms_biz_size") || ""; } catch (e) {}
    if (SIZE_PROFILES[s]) return s;
    var d = db();
    return classifyBusiness({ customers: arr(d, "customers").length, deals: arr(d, "deals").length }); }
  function money(n) { return "Rs " + Math.round(num(n)).toLocaleString(); }
  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  function audit(action, detail) {
    try { var log = JSON.parse(localStorage.getItem("cms_audit_log") || "[]");
      log.unshift({ at: new Date().toISOString(), action: action, detail: detail || "" });
      localStorage.setItem("cms_audit_log", JSON.stringify(log.slice(0, 200))); } catch (e) {}
  }
  function stat(label, value) {
    return '<div style="background:var(--cms-soft,#e8f5ee);border:1px solid var(--cms-border,#cfdcd3);' +
      'border-radius:12px;padding:10px 12px;min-width:130px;flex:1">' +
      '<div style="font-size:20px;font-weight:700;color:var(--cms-heading,#641726)">' + esc(value) + "</div>" +
      '<div style="font-size:12px;color:var(--cms-muted,#4d5a53)">' + esc(label) + "</div></div>";
  }
  function row(cells) { return "<tr>" + cells.map(function (c) {
    return '<td style="padding:6px 8px;border-bottom:1px solid var(--cms-border,#cfdcd3);color:var(--cms-text,#1c2b24)">' + c + "</td>"; }).join("") + "</tr>"; }
  function table(head, rows) {
    return '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr>' +
      head.map(function (h) { return '<th style="text-align:start;padding:6px 8px;color:var(--cms-heading,#641726)">' + esc(h) + "</th>"; }).join("") +
      "</tr>" + rows.join("") + "</table></div>";
  }
  function sizeHtml(service) {
    var s = size(), p = SIZE_PROFILES[s], sp = serviceParams(service, s);
    var btns = ["small", "medium", "large"].map(function (k) {
      var on = k === s;
      return '<button type="button" data-cms-size="' + k + '" style="padding:7px 14px;border-radius:999px;cursor:pointer;' +
        "border:1px solid var(--cms-primary,#7a1f2b);font-weight:700;" +
        (on ? "background:var(--cms-primary,#7a1f2b);color:var(--cms-on-primary,#fff)"
            : "background:var(--cms-card,#fff);color:var(--cms-heading,#641726)") + '">' +
        esc(T("cms_size_" + k, k)) + "</button>";
    }).join(" ");
    return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0">' + btns + "</div>" +
      '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
      esc(T("cms_size_hint", "Parameters for your business size. Limits are owner settings, never prices.")) + "<br>" +
      esc(T("cms_p_users", "Users")) + ": " + esc(p.users) + " · " +
      esc(T("cms_p_customers", "Customers")) + ": " + p.customers.toLocaleString() + " · " +
      esc(T("cms_p_deals", "Active deals")) + ": " + p.deals.toLocaleString() + " · " +
      esc(T("cms_p_pipelines", "Pipelines")) + ": " + esc(p.pipelines) + " · " +
      esc(T("cms_p_tickets", "Tickets / month")) + ": " + p.ticketsMonth.toLocaleString() + " · " +
      esc(T("cms_p_followups", "Follow-ups / day")) + ": " + p.followupsDay + " · " +
      esc(T("cms_p_alert", "Alert after (days)")) + ": " + sp.alertDays + "</p>";
  }
  function extraHtml(page) {
    var d = db(), s = size();
    var ph = pipelineHealth(d, s), fc = forecastScenarios(d), fq = followupQueue(d, s),
        sla = ticketSLA(d), ca = consentAudit(d), dq = dataQuality(d),
        cv = customerValue(d), hs = healthScore(d, s), fh = formHealth(d),
        ad = automationDryRun(d);
    var stats = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">' +
      stat(T("cms_health", "CMS health score"), hs.total + "/100") +
      stat(T("cms_open_value", "Open pipeline value"), money(ph.openValue)) +
      stat(T("cms_forecast_base", "Forecast (weighted)"), money(fc.base)) +
      stat(T("cms_optin_rate", "Opt-in rate"), ca.optinRate + "%") +
      stat(T("cms_overdue_fu", "Overdue follow-ups"), fq.overdue) +
      stat(T("cms_sla_breach", "Ticket SLA breached"), sla.breached) + "</div>";
    var body = "";
    if (page === "deals.html" || page === "dashboard.html" || page === "reports.html") {
      body += "<h4>" + esc(T("cms_pipeline_health", "Pipeline health")) + "</h4>" +
        table([T("cms_stage", "Stage"), T("cms_count", "Count"), T("cms_value", "Value"), T("cms_weighted", "Weighted")],
          ph.stages.map(function (x) { return row([esc(x.stage) + " (" + x.prob + "%)", x.count, money(x.value), money(x.weighted)]); })) +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_stale", "Stale deals")) + ": " + ph.staleCount + " (" + money(ph.staleValue) + ") · " +
        esc(T("cms_conversion", "Win conversion")) + ": " + ph.conversion + "% · " +
        esc(T("cms_avg_deal", "Average deal")) + ": " + money(ph.avgDeal) + "</p>" +
        "<h4>" + esc(T("cms_forecast_scenarios", "Forecast scenarios")) + "</h4>" +
        table([T("cms_scenario", "Scenario"), T("cms_value", "Value")], [
          row([esc(T("cms_conservative", "Conservative")), money(fc.conservative)]),
          row([esc(T("cms_base", "Base")), money(fc.base)]),
          row([esc(T("cms_stretch", "Stretch")), money(fc.stretch)]),
          row([esc(T("cms_closing_month", "Closing this month (weighted)")), money(fc.closingThisMonth) + " · " + fc.closingCount]),
          row([esc(T("cms_commit", "Commit (Quoted+)")), money(fc.commit) + " · " + fc.commitCount])
        ]);
    }
    if (page === "tasks.html" || page === "dashboard.html") {
      body += "<h4>" + esc(T("cms_followup_queue", "Follow-up queue")) + "</h4>" +
        table([T("cms_item", "Item"), T("cms_count", "Count")], [
          row([esc(T("cms_overdue_fu", "Overdue follow-ups")), fq.overdue]),
          row([esc(T("cms_escalate", "Escalate to manager")), fq.escalate]),
          row([esc(T("cms_due_today", "Due today")), fq.dueToday]),
          row([esc(T("cms_next7", "Next 7 days")), fq.next7]),
          row([esc(T("cms_no_date", "No date set")), fq.noDate]),
          row([esc(T("cms_completion", "Completion rate")), fq.completion + "%"])
        ]);
    }
    if (page === "tickets.html" || page === "dashboard.html") {
      body += "<h4>" + esc(T("cms_ticket_sla", "Ticket SLA")) + "</h4>" +
        table([T("cms_priority", "Priority"), "SLA", T("cms_open", "Open")],
          Object.keys(sla.byPriority).map(function (p) {
            return row([esc(p), sla.byPriority[p].slaHours + "h", sla.byPriority[p].open]); })) +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_resolution", "Resolution rate")) + ": " + sla.resolution + "% · " +
        esc(T("cms_unassigned", "Unassigned")) + ": " + sla.unassigned + " · " +
        esc(T("cms_at_risk", "Due today (at risk)")) + ": " + sla.atRisk + "</p>";
    }
    if (page === "customers.html" || page === "contacts.html" || page === "sources.html" || page === "dashboard.html") {
      body += "<h4>" + esc(T("cms_consent_audit", "Consent audit")) + "</h4>" +
        table([T("cms_source", "Source"), T("cms_count", "Count"), T("cms_optin", "Opted in")],
          Object.keys(ca.bySource).map(function (k) {
            return row([esc(k), ca.bySource[k].total, ca.bySource[k].optin]); })) +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_sendable", "Sendable (opt-in + reachable)")) + ": " + ca.sendable + " · " +
        esc(T("cms_blocked", "Auto-blocked (no opt-in)")) + ": " + ca.blocked + " · " +
        esc(T("cms_weak_proof", "Opt-in with weak proof")) + ": " + ca.weakProof + "</p>" +
        "<h4>" + esc(T("cms_data_quality", "Data quality")) + "</h4>" +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_health", "CMS health score")) + ": " + dq.healthScore + "/100 · " +
        esc(T("cms_missing_phone", "Missing phone")) + ": " + dq.missingPhone + " · " +
        esc(T("cms_missing_email", "Missing email")) + ": " + dq.missingEmail + " · " +
        esc(T("cms_duplicates", "Duplicate phones")) + ": " + dq.duplicates + " · " +
        "Hot/Warm/Cold: " + dq.bands.hot + "/" + dq.bands.warm + "/" + dq.bands.cold + "</p>" +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_total_value", "Customer lifetime value")) + ": " + money(cv.totalValue) + " · " +
        esc(T("cms_top5_share", "Top-5 customer share")) + ": " + cv.top5Share + "% · VIP: " + cv.vip + "</p>";
    }
    if (page === "segments.html") {
      var segs = segmentAudience(d);
      body += "<h4>" + esc(T("cms_segment_audience", "Segment audience (consent-valid)")) + "</h4>" +
        (segs.length ? table([T("cms_segment", "Segment"), T("cms_matched", "Matched"),
            T("cms_sendable", "Sendable"), T("cms_excluded", "Excluded (no opt-in)")],
          segs.map(function (x) { return row([esc(x.name), x.matched, x.sendable, x.excludedOptout]); }))
          : '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' + esc(T("cms_no_segments", "No segments yet.")) + "</p>") +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_consent_rule", "Only opt-in customers enter a send list. Sending happens in SCMS after calculation + your approval.")) + "</p>";
    }
    if (page === "forms.html") {
      body += "<h4>" + esc(T("cms_form_health", "Lead form health")) + "</h4>" +
        table([T("cms_item", "Item"), T("cms_count", "Count")], [
          row([esc(T("cms_forms", "Forms")), fh.forms]),
          row([esc(T("cms_submissions", "Submissions")), fh.submissions]),
          row([esc(T("cms_consent_field", "Forms with consent field")), fh.withConsentField]),
          row([esc(T("cms_duplicates", "Duplicate phones")), fh.duplicatePhones])
        ]);
    }
    if (page === "automation.html") {
      body += "<h4>" + esc(T("cms_automation_dry", "Automation dry-run (sends nothing)")) + "</h4>" +
        table([T("cms_item", "Item"), T("cms_count", "Count")], [
          row([esc(T("cms_rules_active", "Active rules")), ad.active + " / " + ad.rules]),
          row([esc(T("cms_would_escalate", "Would escalate follow-ups")), ad.wouldEscalateFollowups]),
          row([esc(T("cms_would_alert", "Would alert tickets")), ad.wouldAlertTickets]),
          row([esc(T("cms_would_stale", "Would flag stale deals")), ad.wouldFlagStaleDeals])
        ]) +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_automation_rule", "Paid actions always show the total bill first. No hidden meter.")) + "</p>";
    }
    if (page === "team.html" || page === "agency.html") {
      var rm = roleMatrix(s);
      body += "<h4>" + esc(T("cms_role_matrix", "Role matrix")) + "</h4>" +
        table([T("cms_role", "Role"), T("cms_customers", "Customers"), T("cms_deals", "Deals"),
               T("cms_tickets", "Tickets"), T("cms_segments", "Segments"), T("cms_reports", "Reports")],
          Object.keys(rm).map(function (r) { var x = rm[r];
            return row([esc(r), x.customers ? "✓" : "—", x.deals ? "✓" : "—", x.tickets ? "✓" : "—",
                        x.segments ? "✓" : "—", x.reports ? "✓" : "—"]); })) +
        '<p style="font-size:13px;color:var(--cms-muted,#4d5a53)">' +
        esc(T("cms_roles_soon", "Server role enforcement: Coming Soon (connection phase). This matrix is the agreed rule.")) + "</p>";
    }
    body += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
      '<button type="button" id="cmsT5Pack" style="padding:9px 16px;border-radius:10px;cursor:pointer;border:0;font-weight:700;background:var(--cms-btn,#7a1f2b);color:var(--cms-on-btn,#fff)">' +
        esc(T("cms_manager_pack", "Manager pack (CSV)")) + "</button>" +
      '<button type="button" id="cmsT5Backup" style="padding:9px 16px;border-radius:10px;cursor:pointer;font-weight:700;border:1px solid var(--cms-primary,#7a1f2b);background:var(--cms-card,#fff);color:var(--cms-heading,#641726)">' +
        esc(T("cms_backup", "Backup (JSON)")) + "</button>" +
      '<label style="padding:9px 16px;border-radius:10px;cursor:pointer;font-weight:700;border:1px solid var(--cms-primary,#7a1f2b);background:var(--cms-card,#fff);color:var(--cms-heading,#641726)">' +
        esc(T("cms_restore", "Restore backup")) +
        '<input type="file" id="cmsT5Restore" accept=".json,application/json" style="display:none"></label>' +
      '<span id="cmsT5Msg" style="font-size:13px;color:var(--cms-muted,#4d5a53)"></span></div>' +
      '<p style="font-size:12px;color:var(--cms-muted,#4d5a53)">' +
      esc(T("cms_cloud_soon", "Cloud sync: Coming Soon. Data is saved in this browser — keep a backup.")) + "</p>";
    return stats + body;
  }
  var PAGE_SERVICE = { "dashboard.html": "forecast", "customers.html": "customer360",
    "contacts.html": "customer360", "deals.html": "pipeline", "tasks.html": "followups",
    "tickets.html": "tickets", "segments.html": "segments", "automation.html": "automation",
    "forms.html": "forms", "reports.html": "forecast", "timeline.html": "customer360",
    "agency.html": "agency", "team.html": "team", "sources.html": "consent",
    "approvals.html": "consent" };
  function wire(sec) {
    sec.querySelectorAll("[data-cms-size]").forEach(function (b) {
      b.onclick = function () { try { localStorage.setItem("cms_biz_size", b.getAttribute("data-cms-size")); } catch (e) {}
        audit("Business size", b.getAttribute("data-cms-size")); location.reload(); };
    });
    var pack = sec.querySelector("#cmsT5Pack");
    if (pack) pack.onclick = function () {
      var d = db(), s = size(), ph = pipelineHealth(d, s), fc = forecastScenarios(d),
          ca = consentAudit(d), fq = followupQueue(d, s), sla = ticketSLA(d), hs = healthScore(d, s);
      var lines = ["section,item,value",
        "health,score," + hs.total,
        "pipeline,open_count," + ph.openCount, "pipeline,open_value," + ph.openValue,
        "pipeline,stale_count," + ph.staleCount, "pipeline,conversion_pct," + ph.conversion,
        "forecast,conservative," + fc.conservative, "forecast,base," + fc.base,
        "forecast,stretch," + fc.stretch, "forecast,closing_this_month," + fc.closingThisMonth,
        "consent,optin," + ca.optin, "consent,blocked," + ca.blocked,
        "consent,optin_rate_pct," + ca.optinRate,
        "followups,overdue," + fq.overdue, "followups,escalate," + fq.escalate,
        "tickets,open," + sla.open, "tickets,breached," + sla.breached];
      ph.stages.forEach(function (x) { lines.push("stage," + x.stage + "," + x.count + " deals / " + x.value); });
      segmentAudience(d).forEach(function (x) {
        lines.push("segment," + String(x.name).replace(/,/g, " ") + ",matched " + x.matched + " sendable " + x.sendable); });
      download("cms-manager-pack.csv", lines.join("\n"), "text/csv");
      var m1 = sec.querySelector("#cmsT5Msg"); if (m1) m1.textContent = "✅ Downloaded: cms-manager-pack.csv";
      audit("Manager pack", "CSV");
    };
    var backup = sec.querySelector("#cmsT5Backup");
    if (backup) backup.onclick = function () {
      var data = {};
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i);
        if (k && /^(cms|lm_|lang)/.test(k)) data[k] = localStorage.getItem(k); }
      download("cms-backup-" + today(0) + ".json", JSON.stringify(
        { app: "branleash-cms-backup", version: 22, at: new Date().toISOString(), data: data }, null, 2),
        "application/json");
      var m2 = sec.querySelector("#cmsT5Msg"); if (m2) m2.textContent = "✅ Downloaded: cms-backup-" + today(0) + ".json";
      audit("Backup downloaded", Object.keys(data).length + " keys");
    };
    var restore = sec.querySelector("#cmsT5Restore");
    if (restore) restore.onchange = function () {
      var f = restore.files && restore.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var msg = sec.querySelector("#cmsT5Msg");
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || parsed.app !== "branleash-cms-backup" || !parsed.data) throw new Error("bad backup");
          if (!confirm(T("cms_restore_confirm", "Restore this backup on this device? Current device data will be replaced."))) return;
          Object.keys(parsed.data).forEach(function (k) {
            if (/^(cms|lm_|lang)/.test(k)) localStorage.setItem(k, parsed.data[k]); });
          audit("Backup restored", f.name);
          location.reload();
        } catch (e) { if (msg) msg.textContent = "⚠️ " + f.name; }
      };
      reader.readAsText(f);
    };
  }
  function init() {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var service = PAGE_SERVICE[page];
    if (!service || document.getElementById("cms-top5")) return;
    var sec = document.createElement("section");
    sec.className = "panel"; sec.id = "cms-top5";
    sec.innerHTML = "<h3>" + esc(T("cms_top5_title", "Professional customer controls")) +
      " · " + esc(T("cms_biz_size", "Business size")) + "</h3>" +
      sizeHtml(service) + extraHtml(page);
    var main = document.querySelector(".main,main,.wrap") || document.body;
    main.appendChild(sec);
    wire(sec);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : this);
