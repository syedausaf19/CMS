// CMS by Branleash v15 (licence/white-label + social customers + browser gaps; v14 base kept)
// CMS by Branleash v12 (micro audit fix: trial/opt-in/approval/team/identity; v10/v11 kept) —
// import wizard preview, reminders, weighted forecast — all real in-browser) — Customer Management (customers/results side of the
// BMS -> Content Creation -> Branleash -> CMS cycle).
// Every workspace below works right now in this browser (localStorage).
// Cloud/team sync: Coming Soon (cms-v10.sql is the schema for when it connects) — until then
// the cloud sections on each page stay honest (sign-in / Coming Soon).
// Rules: opt-in only, full calculation + approval before any send/spend,
// never fake a send, prices owner-adjustable (badges are defaults).
window.escHtml = function (s) { return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); };
window.CMS = {
  version: "cms31",
  branleashUrl: "https://cms-sigma-indol.vercel.app", scmsUrl: "https://marketing-outreach-lac.vercel.app",
  honest: function (live) { return live ? "Connected" : "Coming Soon"; },
  sources: ["consented", "extractor", "uploaded"],
  cycle: ["BMS", "Content Creation", "Branleash", "CMS"]
};
(function () {
  "use strict";
  var KEY = "cms4_db";
  var STAGES = ["New", "Contacted", "Qualified", "Quoted", "Negotiation", "Won", "Lost"];
  function uid() { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function today(offset) { var d = new Date(); d.setDate(d.getDate() + (offset || 0)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function seed() {
    var c1 = uid(), c2 = uid(), c3 = uid(), c4 = uid();
    return {
      customers: [
        { id: c1, name: "Sample — Ahmed Raza", phone: "+92 300 0000001", city: "Lahore", tag: "VIP", source: "consented", optin: true, score: 85, value: 45000 },
        { id: c2, name: "Sample — Fatima Noor", phone: "+92 321 0000002", city: "Karachi", tag: "New", source: "uploaded", optin: false, score: 35, value: 12000 },
        { id: c3, name: "Sample — City Clinic", phone: "+92 42 0000003", city: "Lahore", tag: "Clinic", source: "extractor", optin: false, score: 40, value: 0 },
        { id: c4, name: "Sample — Bilal Khan", phone: "+92 333 0000004", city: "Islamabad", tag: "VIP", source: "consented", optin: true, score: 72, value: 28000 }
      ],
      deals: [
        { id: uid(), title: "Sample deal — Annual package", customerId: c1, value: 45000, stage: "Quoted", close: today(6) },
        { id: uid(), title: "Sample deal — Starter package", customerId: c2, value: 12000, stage: "New", close: today(20) },
        { id: uid(), title: "Sample deal — Renewal", customerId: c4, value: 28000, stage: "Negotiation", close: today(3) }
      ],
      tasks: [{ id: uid(), title: "Call Sample — Ahmed Raza about quote", customerId: c1, due: today(0), done: false, priority: "High" }],
      tickets: [{ id: uid(), subject: "Sample ticket — Login help", customerId: c2, priority: "Medium", status: "Open", due: today(1) }],
      timeline: [{ id: uid(), customerId: c1, kind: "note", text: "Sample note — quote sent, waiting for reply.", at: today(0) }],
      templates: [
        { id: uid(), name: "Welcome", body: "Hi {name}, thanks for reaching out to {business}. How can we help you today?" },
        { id: uid(), name: "Follow-up", body: "Hi {name}, just checking in — did you get a chance to look at the quote we sent?" }
      ],
      forms: [{ id: uid(), name: "Contact us", fields: [{ label: "Name", type: "text" }, { label: "Phone", type: "tel" }, { label: "Message", type: "textarea" }] }],
      segments: [{ id: uid(), name: "VIP customers", field: "tag", value: "VIP" }],
      rules: [{ id: uid(), name: "New lead follow-up", trigger: "new_lead", action: "create_task", delay: 0, active: true }],
      approvals: [], submissions: [], runs: []
    };
  }
  var db, rawDb = null;
  try { rawDb = localStorage.getItem(KEY); db = JSON.parse(rawDb || "null"); } catch (e) { db = null; }
  if (!db || !Array.isArray(db.customers)) {
    if (rawDb) { try { localStorage.setItem(KEY + "_backup_" + Date.now(), rawDb); } catch (e) {} }
    db = seed(); save();
  }
  ["deals","tasks","tickets","timeline","templates","forms","segments","rules","approvals","submissions","runs"].forEach(function (k) { if (!Array.isArray(db[k])) db[k] = []; });
  function safeId(v) { var x = String(v || "").replace(/[^A-Za-z0-9_-]/g, ""); return x || uid(); }
  db.customers = db.customers.filter(function (c) { return c && typeof c === "object"; });
  db.customers.forEach(function (c) {
    c.id = safeId(c.id); c.name = String(c.name || ""); c.phone = String(c.phone || ""); c.city = String(c.city || "");
    c.tag = String(c.tag || ""); c.email = String(c.email || "");
    if (["consented","uploaded","extractor"].indexOf(c.source) < 0) c.source = "uploaded";
    c.optin = !!c.optin && c.source !== "extractor";
    c.value = Math.max(0, Number(c.value || 0) || 0); c.score = Math.max(0, Math.min(100, Number(c.score || 0) || 0));
  });
  ["deals","tasks","tickets","timeline","templates","forms","segments","rules","approvals","submissions"].forEach(function (k) {
    db[k] = db[k].filter(function (x) { return x && typeof x === "object"; });
    db[k].forEach(function (x) { x.id = safeId(x.id); if (x.customerId) x.customerId = safeId(x.customerId); });
  });
  db.deals.forEach(function (d) { if (STAGES.indexOf(d.stage) < 0) d.stage = "New"; d.value = Math.max(0, Number(d.value || 0) || 0); d.title = String(d.title || ""); d.close = String(d.close || ""); });
  db.forms.forEach(function (f) { if (!Array.isArray(f.fields)) f.fields = []; f.fields = f.fields.filter(function (x) { return x && typeof x === "object"; }); });
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { var m = document.getElementById("cms4msg"); if (m) m.textContent = "Storage is full — export CSV now, then delete old sample rows. Latest change may not be saved."; return false; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function cust(id) { return db.customers.find(function (c) { return c.id === id; }); }
  function cname(id) { var c = cust(id); return c ? c.name : "—"; }
  function log(customerId, kind, text) { db.timeline.unshift({ id: uid(), customerId: customerId || "", kind: kind, text: text, at: today(0) }); }
  function money(n) { return "Rs " + Number(n || 0).toLocaleString(); }
  function csvDownload(name, rows) {
    var csv = rows.map(function (r) { return r.map(function (v) { var s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function matchSegment(s, c) {
    if (s.field === "tag") return (c.tag || "").toLowerCase().indexOf(String(s.value).toLowerCase()) > -1;
    if (s.field === "city") return (c.city || "").toLowerCase() === String(s.value).toLowerCase();
    if (s.field === "source") return c.source === s.value;
    if (s.field === "score") return Number(c.score || 0) >= Number(s.value || 0);
    if (s.field === "optin") return !!c.optin;
    return false;
  }

  // ---- CMS v9: explainable lead scoring, duplicate merge, forecast, reminders, import wizard ----
  var PROB = { "New": 10, "Contacted": 25, "Qualified": 40, "Quoted": 60, "Negotiation": 75, "Won": 100, "Lost": 0 };
  function normPhone(p) { var d = String(p || "").replace(/\D/g, ""); if (d.indexOf("92") === 0 && d.length > 10) d = d.slice(2); if (d.indexOf("0") === 0) d = d.slice(1); return d; }
  function scoreCustomer(c) {
    var score = 10, reasons = [["Base score", 10]];
    function add(n, label) { score += n; reasons.push([label, n]); }
    if (c.optin) add(20, "Opted in");
    if (c.source === "consented") add(15, "Consented source"); else if (c.source === "uploaded") add(5, "Uploaded source");
    if (normPhone(c.phone).length >= 7) add(10, "Has phone");
    if (c.city) add(5, "Has city");
    if (/vip/i.test(c.tag || "")) add(10, "VIP tag"); else if (c.tag) add(5, "Has tag");
    if (Number(c.value || 0) >= 50000) add(15, "Lifetime value"); else if (Number(c.value || 0) >= 10000) add(10, "Lifetime value"); else if (Number(c.value || 0) > 0) add(5, "Lifetime value");
    var myDeals = db.deals.filter(function (d) { return d.customerId === c.id; });
    var open = myDeals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    if (open.length) add(Math.round(Math.max.apply(null, open.map(function (d) { return PROB[d.stage] || 0; })) * 0.2), "Open deal");
    if (myDeals.some(function (d) { return d.stage === "Won"; })) add(15, "Won deal");
    var last = db.timeline.filter(function (t) { return t.customerId === c.id; }).map(function (t) { return t.at; }).sort().pop();
    if (last && last >= today(-7)) add(10, "Recent activity"); else if (last && last >= today(-30)) add(5, "Recent activity");
    if (db.tickets.some(function (t) { return t.customerId === c.id && t.status !== "Resolved"; })) add(-5, "Open ticket");
    return { score: Math.max(0, Math.min(100, score)), reasons: reasons };
  }
  function scoreBand(n) { return n >= 70 ? "Hot" : n >= 40 ? "Warm" : "Cold"; }
  function dupPairs() {
    var byPhone = {}, byNameCity = {}, pairs = [], seen = {};
    db.customers.forEach(function (c) {
      var p = normPhone(c.phone), nc = c.city ? String(c.name || "").trim().toLowerCase() + "|" + String(c.city).trim().toLowerCase() : "";
      [["p:" + p, p.length >= 7], ["n:" + nc, !!nc]].forEach(function (pair) {
        if (!pair[1]) return;
        var first = pair[0].charAt(0) === "p" ? byPhone[p] : byNameCity[nc];
        if (first && first.id !== c.id && !seen[first.id + "|" + c.id]) { seen[first.id + "|" + c.id] = 1; pairs.push([first, c]); }
        if (!first) { if (pair[0].charAt(0) === "p") byPhone[p] = c; else byNameCity[nc] = c; }
      });
    });
    return pairs;
  }
  function forecast() {
    var open = db.deals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    var weighted = open.reduce(function (a, d) { return a + Number(d.value || 0) * (PROB[d.stage] || 0) / 100; }, 0);
    var won = db.deals.filter(function (d) { return d.stage === "Won"; }).reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
    var month = today(0).slice(0, 7);
    var closing = open.filter(function (d) { return String(d.close || "").slice(0, 7) === month; })
      .reduce(function (a, d) { return a + Number(d.value || 0) * (PROB[d.stage] || 0) / 100; }, 0);
    var overdue = open.filter(function (d) { return d.close && d.close < today(0); }).length;
    return { weighted: Math.round(weighted), won: won, total: Math.round(weighted), closing: Math.round(closing), overdue: overdue, open: open };
  }
  function reminderTasks() {
    return db.tasks.filter(function (t) { return !t.done && t.due && t.due <= today(7); })
      .sort(function (a, b) { return String(a.due).localeCompare(String(b.due)); });
  }
  function parseCsv(text) {
    var firstLine = String(text || "").split(/\r?\n/)[0] || "";
    if (firstLine.indexOf(",") < 0 && (firstLine.indexOf(";") > -1 || firstLine.indexOf("\t") > -1)) {
      text = String(text).split(/\r?\n/).map(function (l) { return l.replace(/[;\t]/g, ","); }).join("\n");
    }
    var rows = [], row = [], cell = "", q = false, i, ch;
    for (i = 0; i < text.length; i++) { ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell.trim()); cell = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell.trim()); cell = ""; if (row.join("")) rows.push(row); row = []; }
      else cell += ch;
    }
    row.push(cell.trim()); if (row.join("")) rows.push(row);
    if (!rows.length) return { ready: [], dup: 0, invalid: 0, truncated: 0 };
    var headRow = rows[0].map(function (x) { return x.toLowerCase().trim(); });
    var headHits = headRow.filter(function (x) { return /^(name|customer|phone|mobile|whatsapp|city|tag|segment|email|e-mail)$/.test(x); }).length;
    var isHeader = headHits >= 2;
    var idx = { name: 0, phone: 1, city: 2, tag: 3, email: -1 };
    if (isHeader) { headRow.forEach(function (x, k) {
      if (/^(name|customer)$/.test(x)) idx.name = k; else if (/^(phone|mobile|whatsapp)$/.test(x)) idx.phone = k;
      else if (x === "city") idx.city = k; else if (/^(tag|segment)$/.test(x)) idx.tag = k;
      else if (/^(email|e-mail)$/.test(x)) idx.email = k; }); rows = rows.slice(1); }
    var truncated = Math.max(0, rows.length - 5000);
    if (rows.length > 5000) rows = rows.slice(0, 5000);
    var ready = [], dup = 0, invalid = 0, seenPhones = {}, seenNameCity = {};
    db.customers.forEach(function (c) { if (c.city) seenNameCity[String(c.name||"").trim().toLowerCase() + "|" + String(c.city).trim().toLowerCase()] = 1; });
    db.customers.forEach(function (c) { var p = normPhone(c.phone); if (p.length >= 7) seenPhones[p] = 1; });
    rows.forEach(function (r) {
      var name = r[idx.name] || "", phone = r[idx.phone] || "";
      if (!name || (phone && normPhone(phone).length < 7)) { invalid++; return; }
      var p = normPhone(phone);
      if (p.length >= 7 && seenPhones[p]) { dup++; return; }
      var nc = name.trim().toLowerCase() + "|" + String(r[idx.city] || "").trim().toLowerCase();
      if (r[idx.city] && seenNameCity[nc]) { dup++; return; }
      if (p.length >= 7) seenPhones[p] = 1;
      if (r[idx.city]) seenNameCity[nc] = 1;
      ready.push({ name: name, phone: phone, city: r[idx.city] || "", tag: r[idx.tag] || "", email: idx.email > -1 ? (r[idx.email] || "") : "" });
    });
    return { ready: ready, dup: dup, invalid: invalid, truncated: truncated };
  }
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  var PAGES = ["dashboard", "customers", "deals", "segments", "forms", "automation", "tasks", "tickets", "timeline", "templates", "reports", "approvals", "sources"];
  if (PAGES.indexOf(page) < 0) return;
  var css = "#cms4ws{background:#fff;border:2px solid var(--cms-btn,#7a1f2b);border-radius:14px;padding:18px;margin:0 0 20px;box-shadow:0 4px 18px rgba(87,20,35,.12)}"
    + "#cms4ws h2{color:var(--cms-heading,#641726);margin:0 0 4px;font-size:21px}#cms4ws h3{color:var(--cms-heading,#641726);margin:16px 0 8px}"
    + "#cms4ws .note{color:#555;font-size:13px;margin:0 0 12px;line-height:1.6}"
    + "#cms4ws input,#cms4ws select,#cms4ws textarea{width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin:4px 0 10px;font-size:15px}"
    + "#cms4ws .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}"
    + "#cms4ws .card{border:1px solid #e0e0e0;border-radius:12px;padding:12px;background:#fafafa;margin:8px 0}"
    + "#cms4ws .btn{display:inline-block;padding:10px 16px;background:var(--cms-btn,#7a1f2b);color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;margin:2px 4px 2px 0;text-decoration:none}"
    + "#cms4ws .ghost{background:#fff;color:var(--cms-heading,#641726);border:2px solid var(--cms-btn,#7a1f2b)}#cms4ws .danger{background:#fff;color:#c62828;border:2px solid #c62828}"
    + "#cms4ws .badge{display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;background:var(--cms-soft,#f7e8eb);color:var(--cms-heading,#641726);border:1px solid var(--cms-btn,#7a1f2b)}"
    + "#cms4ws .badge.warn{background:#fff8e1;color:#8d6e00;border-color:#f57f17}#cms4ws .badge.bad{background:#ffebee;color:#c62828;border-color:#c62828}"
    + "#cms4ws .board{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px}#cms4ws .col{flex:0 0 210px;background:#f2f7f4;border-radius:12px;padding:10px;min-height:120px}"
    + "#cms4ws .deal{background:#fff;border:1px solid #d7e8dd;border-radius:10px;padding:10px;margin:8px 0;cursor:grab}"
    + "#cms4ws table{width:100%;border-collapse:collapse}#cms4ws td,#cms4ws th{border-bottom:1px solid #e0e0e0;padding:8px;text-align:left}"
    + "#cms4ws .msg{font-weight:700;color:var(--cms-heading,#641726);min-height:20px}#cms4ws label{font-weight:700;color:#333;font-size:14px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function head(title) {
    title = String(title || "").replace(/^[\s\uFE0F]*(?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]+)\s*/u, "");
    return "<h2>" + title + "</h2><p class=\"note\"><span class=\"badge\">Working now</span> "
      + "Saved in this browser (localStorage). Sample rows are labelled Sample — delete them anytime. "
      + "Cloud/team sync: Coming Soon — this workspace is saved in this browser only. "
      + "Opt-in only — full calculation + your approval before any send or spend. Nothing is sent from here.</p>"
      + "<p class=\"note\"><span class=\"badge\">Included in plan</span> <span class=\"badge warn\">Credits</span> <span class=\"badge warn\">Coming Soon</span></p>"
      + "<p class=\"msg\" id=\"cms4msg\"></p>";
  }
  function say(t) { var m = document.getElementById("cms4msg"); if (m) m.textContent = t; }
  function custOptions(sel) {
    return db.customers.map(function (c) { return "<option value=\"" + esc(c.id) + "\"" + (c.id === sel ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("");
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
  var R = {};
  R.dashboard = function () {
    var open = db.deals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    var pipe = open.reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
    var fc = forecast();
    var hot = db.customers.filter(function (c) { return (c.score || 0) >= 70; }).sort(function (a, b) { return (b.score || 0) - (a.score || 0); }).slice(0, 5);
    var rem = reminderTasks();
    var q = (window._cms10q || "").toLowerCase();
    var results = "";
    if (q) {
      var hits = [];
      db.customers.forEach(function (c) { if ([c.name,c.phone,c.city,c.tag].join(" ").toLowerCase().indexOf(q) > -1) hits.push(["customers.html", "Customer: " + c.name]); });
      db.deals.forEach(function (d) { if ([d.title,cname(d.customerId)].join(" ").toLowerCase().indexOf(q) > -1) hits.push(["deals.html", "Deal: " + d.title]); });
      db.tasks.forEach(function (t) { if ([t.title,cname(t.customerId)].join(" ").toLowerCase().indexOf(q) > -1) hits.push(["tasks.html", "Task: " + t.title]); });
      db.tickets.forEach(function (t) { if ([t.subject,cname(t.customerId)].join(" ").toLowerCase().indexOf(q) > -1) hits.push(["tickets.html", "Ticket: " + t.subject]); });
      db.templates.forEach(function (t) { if ((t.name + " " + t.body).toLowerCase().indexOf(q) > -1) hits.push(["templates.html", "Template: " + t.name]); });
      db.segments.forEach(function (t) { if (String(t.name || "").toLowerCase().indexOf(q) > -1) hits.push(["segments.html", "Segment: " + t.name]); });
      db.forms.forEach(function (t) { if (String(t.name || "").toLowerCase().indexOf(q) > -1) hits.push(["forms.html", "Form: " + t.name]); });
      db.timeline.forEach(function (t) { if ((t.text + " " + cname(t.customerId)).toLowerCase().indexOf(q) > -1) hits.push(["timeline.html", "Timeline: " + t.text]); });
      results = hits.length ? hits.slice(0, 50).map(function (x) { return "<div class=\"card\"><a href=\"/" + x[0] + "\">" + esc(x[1]) + "</a></div>"; }).join("")
        + (hits.length > 50 ? "<p class=\"note\">Showing first 50 of " + hits.length + " results — search more words to narrow.</p>" : "") : "<p>No results.</p>";
    }
    var cards = [["Customers", db.customers.length, "customers.html"], ["Open deals", open.length, "deals.html"],
      ["Pipeline value", money(pipe), "deals.html"], ["Weighted forecast", money(fc.total), "reports.html"],
      ["Open tasks", db.tasks.filter(function (t) { return !t.done; }).length, "tasks.html"],
      ["Open tickets", db.tickets.filter(function (t) { return t.status !== "Resolved"; }).length, "tickets.html"],
      ["Waiting approval", db.approvals.filter(function (a) { return a.status === "Waiting"; }).length, "approvals.html"]];
    return head("🎯 CMS Workspace — one window")
      + "<p class=\"note\">Branleash cycle: BMS → Content Creation → Branleash → <b>CMS (customers &amp; results)</b>. "
      + "Plans: <span class=\"badge\">Base</span> <span class=\"badge\">Advance</span> <span class=\"badge\">Pro</span> — prices are set by the owner and shown on the Subscription page.</p>"
      + "<div class=\"grid\">" + cards.map(function (c) {
        return "<a class=\"card\" href=\"/" + c[2] + "\" style=\"text-decoration:none;color:#222\"><b style=\"font-size:24px;color:var(--cms-heading,#641726)\">" + c[1] + "</b><br>" + c[0] + "</a>";
      }).join("") + "</div>"
      + "<h3>Global search</h3><div class=\"grid\"><div><label>Global search</label>"
      + "<input id=\"g9q\" value=\"" + esc(window._cms10q || "") + "\" placeholder=\"Search customers, deals, tasks, tickets, templates\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.globalSearch()\">Global search</button>" + results
      + "<h3>🔥 Hot leads</h3>" + (hot.map(function (c) {
          return "<div class=\"card\"><b>" + esc(c.name) + "</b> · <span>Lead score</span> " + (c.score || 0)
            + " <span class=\"badge\">" + scoreBand(c.score || 0) + "</span> " + (c.optin ? "<span class=\"badge\">Opted in</span>" : "<span class=\"badge bad\">No opt-in</span>") + "</div>";
        }).join("") || "<p>No results.</p>")
      + "<h3>🔔 Reminders — overdue, today and next 7 days</h3>"
      + (rem.slice(0, 5).map(function (t) {
          return "<div class=\"card\">" + (t.due < today(0) ? "<span class=\"badge bad\">Overdue</span> " : "") + "<b>" + esc(t.title) + "</b> — " + esc(cname(t.customerId)) + " · " + esc(t.due) + "</div>";
        }).join("") || "<p>No results.</p>")
      + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.enableReminders()\">Enable browser reminders</button>"
      + "<p class=\"note\">Reminders work while this app is open on this device.</p>";
  };
  var selCust = "";
  R.customers = function () {
    var q = (window._cms4q || "").toLowerCase();
    var list = db.customers.filter(function (c) { return !q || (c.name + c.city + c.tag + c.phone).toLowerCase().indexOf(q) > -1; });
    var h = head("👥 Customer 360")
      + "<div class=\"grid\"><div><label for=\"c4q\">Search</label><input id=\"c4q\" value=\"" + esc(window._cms4q || "") + "\" placeholder=\"Name, city, tag, phone\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.search()\">Search</button>"
      + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.exportCustomers()\">⬇ CSV</button>"
      + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.recalcScores()\">Recalculate scores</button>"
      + "<h3>➕ Add customer</h3><div class=\"grid\">"
      + "<div><label for=\"c4name\">Name</label><input id=\"c4name\"></div><div><label for=\"c4phone\">Phone / WhatsApp</label><input id=\"c4phone\"></div>"
      + "<div><label for=\"c4city\">City</label><input id=\"c4city\"></div><div><label for=\"c4tag\">Tag</label><input id=\"c4tag\"></div>"
      + "<div><label for=\"c4source\">Source</label><select id=\"c4source\"><option value=\"consented\">Consented</option><option value=\"uploaded\">Uploaded sheet</option><option value=\"extractor\">Public business listing</option></select></div>"
      + "<div><label for=\"c4optin\">Opt-in (permission to message)</label><select id=\"c4optin\"><option value=\"0\">No</option><option value=\"1\">Yes — opted in</option></select></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addCustomer()\">Add customer</button>"
      + "<h3>Customers (" + list.length + ")</h3><div class=\"grid\">"
      + (list.slice(0, 200).map(function (c) {
        return "<div class=\"card\"><b>" + esc(c.name) + "</b><br>" + esc(c.phone) + " · " + esc(c.city)
          + "<br><span class=\"badge" + (c.optin ? "" : " bad") + "\">" + (c.optin ? "Opted in" : "No opt-in") + "</span> "
          + "<span class=\"badge warn\">" + esc(c.tag || "—") + "</span> <span class=\"badge\">Score " + (c.score || 0) + "</span> <span class=\"badge\">" + scoreBand(c.score || 0) + "</span>"
          + "<br><button type=\"button\" class=\"btn\" onclick=\"CMS4.open360('" + esc(c.id) + "')\">Open 360</button>"
          + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delCustomer('" + esc(c.id) + "')\">Delete</button></div>";
      }).join("") || "<p>No customers found.</p>") + "</div>"
      + (list.length > 200 ? "<p class=\"note\">Showing first 200 of " + list.length + " customers — use Search to narrow.</p>" : "");
    var dups = dupPairs();
    h += "<h3>Duplicate customers</h3><p class=\"note\">Same phone or same name and city.</p>"
      + (dups.map(function (pr) {
          return "<div class=\"card\"><b>" + esc(pr[0].name) + "</b> (" + esc(pr[0].phone) + ") ↔ <b>" + esc(pr[1].name) + "</b> (" + esc(pr[1].phone) + ")"
            + "<br><button type=\"button\" class=\"btn\" onclick=\"CMS4.mergeDuplicates('" + pr[0].id + "','" + esc(pr[1].id) + "')\">Merge into first</button></div>";
        }).join("") || "<p>No duplicates found.</p>");
    var c = cust(selCust);
    if (c) {
      var deals = db.deals.filter(function (d) { return d.customerId === c.id; });
      var tasks = db.tasks.filter(function (t) { return t.customerId === c.id && !t.done; });
      var tickets = db.tickets.filter(function (t) { return t.customerId === c.id; });
      var tl = db.timeline.filter(function (t) { return t.customerId === c.id; });
      h += "<h3>🔎 " + esc(c.name) + " — full record</h3><div class=\"card\">"
        + esc(c.phone) + " · " + esc(c.city) + " · Source: " + esc(c.source) + " · Lifetime value: " + money(c.value)
        + "<br><b>Score reasons</b>: " + scoreCustomer(c).reasons.map(function (r) { return "<span class=\"badge\"><span>" + r[0] + "</span> " + (r[1] > 0 ? "+" : "") + r[1] + "</span>"; }).join(" ")
        + "<br><b>Deals:</b> " + (deals.map(function (d) { return esc(d.title) + " (" + esc(d.stage) + ", " + money(d.value) + ")"; }).join("; ") || "none")
        + "<br><b>Open tasks:</b> " + (tasks.map(function (t) { return esc(t.title) + " — " + esc(t.due); }).join("; ") || "none")
        + "<br><b>Tickets:</b> " + (tickets.map(function (t) { return esc(t.subject) + " (" + escHtml(t.status) + ")"; }).join("; ") || "none")
        + "<br><b>Timeline:</b><br>" + (tl.map(function (t) { return "• " + esc(t.at) + " [" + esc(t.kind) + "] " + esc(t.text); }).join("<br>") || "nothing yet")
        + "<label for=\"c4note\">Add note</label><input id=\"c4note\" placeholder=\"Note for this customer\">"
        + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addNote('" + esc(c.id) + "')\">Save note</button>"
        + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.toggleOptin('" + esc(c.id) + "')\">" + (c.optin ? "Remove opt-in" : "Mark opted in") + "</button></div>";
    }
    return h;
  };
  R.deals = function () {
    var fc = forecast();
    var h = head("📊 Pipeline — drag deals between stages")
      + "<div class=\"card\"><span>Weighted forecast</span>: <b>" + money(fc.total) + "</b> · <span>Closing this month</span>: <b>" + money(fc.closing) + "</b>"
      + (fc.overdue ? " · <span class=\"badge bad\">Overdue close date</span> " + fc.overdue : "") + "</div>"
      + "<h3>➕ New deal</h3><div class=\"grid\"><div><label for=\"d4title\">Deal title</label><input id=\"d4title\"></div>"
      + "<div><label for=\"d4cust\">Customer</label><select id=\"d4cust\">" + custOptions() + "</select></div>"
      + "<div><label for=\"d4value\">Value (Rs)</label><input id=\"d4value\" type=\"number\" value=\"0\"></div>"
      + "<div><label for=\"d4close\">Expected close</label><input id=\"d4close\" type=\"date\"></div>"
      + "<div><label for=\"d4stage\">Stage</label><select id=\"d4stage\">" + STAGES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addDeal()\">Add deal</button><div class=\"board\">";
    STAGES.forEach(function (s) {
      var ds = db.deals.filter(function (d) { return d.stage === s; });
      var tot = ds.reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
      h += "<div class=\"col\" ondragover=\"event.preventDefault()\" ondrop=\"CMS4.drop(event,'" + s + "')\"><b>" + s + "</b><br><span class=\"badge\">" + ds.length + " · " + money(tot) + "</span>"
        + ds.map(function (d) {
          return "<div class=\"deal\" draggable=\"true\" ondragstart=\"event.dataTransfer.setData('text','" + esc(d.id) + "')\"><b>" + esc(d.title) + "</b><br>"
            + esc(cname(d.customerId)) + "<br>" + money(d.value)
            + "<br><span>Probability</span> " + (PROB[d.stage] || 0) + "% · <span>Weighted value</span> " + money(Math.round(Number(d.value || 0) * (PROB[d.stage] || 0) / 100))
            + (d.close ? "<br><span>Expected close</span> " + esc(d.close) + (d.close < today(0) && d.stage !== "Won" && d.stage !== "Lost" ? " <span class=\"badge bad\">Overdue close date</span>" : "") : "")
            + "<br><button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.moveDeal('" + d.id + "',-1)\">◀</button>"
            + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.moveDeal('" + d.id + "',1)\">▶</button>"
            + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delDeal('" + esc(d.id) + "')\">Delete</button></div>";
        }).join("") + "</div>";
    });
    return h + "</div>";
  };
  R.segments = function () {
    var h = head("🧩 Segments — filter, calculate, approve")
      + "<h3>➕ New segment</h3><div class=\"grid\"><div><label for=\"s4name\">Segment name</label><input id=\"s4name\"></div>"
      + "<div><label for=\"s4field\">Rule</label><select id=\"s4field\"><option value=\"tag\">Tag contains</option><option value=\"city\">City is</option>"
      + "<option value=\"source\">Source is</option><option value=\"score\">Lead score at least</option><option value=\"optin\">Opted in</option></select></div>"
      + "<div><label for=\"s4value\">Value</label><input id=\"s4value\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addSegment()\">Create segment</button><h3>Your segments</h3>";
    h += db.segments.map(function (s) {
      var members = db.customers.filter(function (c) { return matchSegment(s, c); });
      var opt = members.filter(function (c) { return c.optin; });
      return "<div class=\"card\"><b>" + esc(s.name) + "</b> — " + esc(s.field) + ": " + esc(s.value)
        + "<br>" + members.length + " customers · <span class=\"badge\">" + opt.length + " opted in</span> "
        + (members.length - opt.length) + " excluded (no opt-in)"
        + "<br>" + members.slice(0, 20).map(function (c) { return esc(c.name); }).join(", ") + (members.length > 20 ? " … +" + (members.length - 20) + " more" : "")
        + "<div class=\"grid\"><div><label>Rate per message (Rs)</label><input id=\"rate-" + s.id + "\" type=\"number\" value=\"5\"></div></div>"
        + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.calcSegment('" + esc(s.id) + "')\">🧮 Full calculation</button> <span id=\"calc-" + s.id + "\"></span>"
        + "<br><label><input type=\"checkbox\" id=\"appr-" + s.id + "\" style=\"width:auto\"> I approve this send and its cost</label><br>"
        + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.approveSegment('" + esc(s.id) + "')\">✅ Approve (does not send yet)</button>"
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delSegment('" + esc(s.id) + "')\">Delete</button></div>";
    }).join("") || "<p>No segments yet.</p>";
    return h + "<p class=\"note\">Approved sends wait in Approvals. Live channel sending is <b>Coming Soon</b> until the channel is connected — never faked.</p>";
  };
  R.forms = function () {
    var h = head("📝 Lead Forms — builder + live preview")
      + "<h3>➕ New form</h3><div class=\"grid\"><div><label for=\"f4name\">Form name</label><input id=\"f4name\" placeholder=\"e.g. Book a visit\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addForm()\">Create form</button>";
    h += db.forms.map(function (f) {
      return "<div class=\"card\"><b>" + esc(f.name) + "</b> <span class=\"badge warn\">Public link: Coming Soon</span>"
        + "<div class=\"grid\"><div><label>Field label</label><input id=\"fl-" + f.id + "\"></div>"
        + "<div><label>Field type</label><select id=\"ft-" + f.id + "\"><option value=\"text\">Text</option><option value=\"tel\">Phone</option>"
        + "<option value=\"email\">Email</option><option value=\"textarea\">Long text</option></select></div></div>"
        + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.addField('" + esc(f.id) + "')\">Add field</button>"
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delForm('" + esc(f.id) + "')\">Delete form</button>"
        + "<h3>Preview — submit creates a customer</h3>"
        + f.fields.map(function (fd, i) {
          return "<label>" + esc(fd.label) + "</label>" + (fd.type === "textarea"
            ? "<textarea id=\"fv-" + f.id + "-" + i + "\"></textarea>"
            : "<input id=\"fv-" + f.id + "-" + i + "\" type=\"" + escHtml(fd.type) + "\">");
        }).join("")
        + "<label><input type=\"checkbox\" id=\"fopt-" + f.id + "\" style=\"width:auto\"> I agree to be contacted (opt-in)</label><br>"
        + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.submitForm('" + esc(f.id) + "')\">Submit preview</button></div>";
    }).join("");
    h += "<h3>Submissions (" + db.submissions.length + ")</h3>" + (db.submissions.slice(0, 50).map(function (s) {
      return "<div class=\"card\">" + esc(s.at) + " — " + esc(s.summary) + "</div>";
    }).join("") || "<p>None yet.</p>");
    return h;
  };
  R.automation = function () {
    var h = head("⚙️ Automation rules")
      + "<h3>➕ New rule</h3><div class=\"grid\"><div><label for=\"a4name\">Rule name</label><input id=\"a4name\"></div>"
      + "<div><label for=\"a4trigger\">When (trigger)</label><select id=\"a4trigger\"><option value=\"new_lead\">New lead</option><option value=\"quote_sent\">Quote sent</option>"
      + "<option value=\"deal_won\">Deal won</option><option value=\"no_reply\">No reply</option></select></div>"
      + "<div><label for=\"a4action\">Then (action)</label><select id=\"a4action\"><option value=\"create_task\">Create follow-up task</option>"
      + "<option value=\"request_approval\">Prepare message for approval</option></select></div>"
      + "<div><label for=\"a4delay\">Delay (days)</label><input id=\"a4delay\" type=\"number\" value=\"0\"></div>"
      + "<div><label for=\"a4rate\">Rate per message (Rs)</label><input id=\"a4rate\" type=\"number\" value=\"5\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addRule()\">Create rule</button><h3>Your rules</h3>";
    h += db.rules.map(function (r) {
      return "<div class=\"card\"><b>" + esc(r.name) + "</b> — " + esc(r.trigger) + " → " + esc(r.action) + " (+" + esc(r.delay) + " days) "
        + "<span class=\"badge" + (r.active ? "" : " warn") + "\">" + (r.active ? "On" : "Off") + "</span><br>"
        + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.runRule('" + esc(r.id) + "')\">▶ Run now (this browser)</button>"
        + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.toggleRule('" + esc(r.id) + "')\">" + (r.active ? "Turn off" : "Turn on") + "</button>"
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delRule('" + esc(r.id) + "')\">Delete</button></div>";
    }).join("") || "<p>No rules yet.</p>";
    h += "<h3>Run log</h3>" + (db.runs.slice(0, 10).map(function (r) {
      return "<div class=\"card\">" + esc(r.at) + " — " + esc(r.text) + "</div>";
    }).join("") || "<p>No runs yet.</p>")
      + "<p class=\"note\">Server-side 24/7 runner: <b>Coming Soon</b> until connected. Message actions never send directly — they go to Approvals with a full calculation.</p>";
    return h;
  };
  R.tasks = function () {
    var rem = reminderTasks();
    var h = head("✅ Tasks — follow-ups")
      + "<h3>🔔 Reminders — overdue, today and next 7 days</h3>"
      + (rem.map(function (t) { return "<div class=\"card\">" + (t.due < today(0) ? "<span class=\"badge bad\">Overdue</span> " : "") + "<b>" + esc(t.title) + "</b> — " + esc(cname(t.customerId)) + " · " + esc(t.due) + "</div>"; }).join("") || "<p>No results.</p>")
      + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.enableReminders()\">Enable browser reminders</button>"
      + "<p class=\"note\">Reminders work while this app is open on this device.</p>"
      + "<h3>➕ New task</h3><div class=\"grid\"><div><label for=\"t4title\">Task</label><input id=\"t4title\"></div>"
      + "<div><label for=\"t4cust\">Customer</label><select id=\"t4cust\">" + custOptions() + "</select></div>"
      + "<div><label for=\"t4due\">Due date</label><input id=\"t4due\" type=\"date\" value=\"" + today(0) + "\"></div>"
      + "<div><label for=\"t4pri\">Priority</label><select id=\"t4pri\"><option>High</option><option selected>Medium</option><option>Low</option></select></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addTask()\">Add task</button><h3>Tasks</h3>";
    h += db.tasks.slice().sort(function (a, b) { return (a.done - b.done) || String(a.due).localeCompare(String(b.due)); }).map(function (t) {
      var overdue = !t.done && t.due < today(0);
      return "<div class=\"card\">" + (t.done ? "✔ " : "") + "<b>" + esc(t.title) + "</b> — " + esc(cname(t.customerId))
        + " · Due " + esc(t.due) + " · " + esc(t.priority) + (overdue ? " <span class=\"badge bad\">Overdue</span>" : (!t.done && t.due === today(0) ? " <span class=\"badge warn\">Due today</span>" : ""))
        + "<br>" + (t.done ? "" : "<button type=\"button\" class=\"btn\" onclick=\"CMS4.doneTask('" + esc(t.id) + "')\">Done</button>"
        + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.snoozeTask('" + esc(t.id) + "',1)\">Snooze 1 day</button>"
        + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.snoozeTask('" + esc(t.id) + "',7)\">Snooze 7 days</button>")
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delTask('" + esc(t.id) + "')\">Delete</button></div>";
    }).join("") || "<p>No tasks yet.</p>";
    return h;
  };
  R.tickets = function () {
    var h = head("🎫 Support tickets")
      + "<h3>➕ New ticket</h3><div class=\"grid\"><div><label for=\"k4subject\">Subject</label><input id=\"k4subject\"></div>"
      + "<div><label for=\"k4cust\">Customer</label><select id=\"k4cust\">" + custOptions() + "</select></div>"
      + "<div><label for=\"k4pri\">Priority</label><select id=\"k4pri\"><option>High</option><option selected>Medium</option><option>Low</option></select></div>"
      + "<div><label for=\"k4due\">Reply by (SLA)</label><input id=\"k4due\" type=\"date\" value=\"" + today(1) + "\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addTicket()\">Create ticket</button><h3>Tickets</h3>";
    h += db.tickets.map(function (t) {
      var late = t.status !== "Resolved" && t.due < today(0);
      return "<div class=\"card\"><b>" + esc(t.subject) + "</b> — " + esc(cname(t.customerId)) + " · " + esc(t.priority)
        + " · <span class=\"badge" + (t.status === "Resolved" ? "" : " warn") + "\">" + escHtml(t.status) + "</span> Reply by " + esc(t.due)
        + (late ? " <span class=\"badge bad\">SLA missed</span>" : (t.status !== "Resolved" && t.due === today(0) ? " <span class=\"badge warn\">SLA due today</span>" : ""))
        + "<br><button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.cycleTicket('" + esc(t.id) + "')\">Next status</button>"
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delTicket('" + esc(t.id) + "')\">Delete</button></div>";
    }).join("") || "<p>No tickets yet.</p>";
    return h;
  };
  R.timeline = function () {
    var f = window._cms4tl || "";
    var rows = db.timeline.filter(function (t) { return !f || t.customerId === f; });
    return head("🕘 Timeline — every customer touch")
      + "<div class=\"grid\"><div><label for=\"tl4cust\">Filter by customer</label><select id=\"tl4cust\" onchange=\"CMS4.filterTimeline()\">"
      + "<option value=\"\">All customers</option>" + custOptions(f) + "</select></div></div>"
      + "<h3>➕ Add entry</h3><div class=\"grid\"><div><label for=\"tl4who\">Customer</label><select id=\"tl4who\">" + custOptions() + "</select></div>"
      + "<div><label for=\"tl4kind\">Type</label><select id=\"tl4kind\"><option value=\"note\">Note</option><option value=\"call\">Call</option>"
      + "<option value=\"message\">Message</option><option value=\"deal\">Deal</option><option value=\"ticket\">Ticket</option></select></div>"
      + "<div><label for=\"tl4text\">What happened</label><input id=\"tl4text\"></div></div>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addTimeline()\">Add to timeline</button><h3>Entries (" + rows.length + ")</h3>"
      + (rows.slice(0, 200).map(function (t) {
        return "<div class=\"card\">" + esc(t.at) + " <span class=\"badge\">" + esc(t.kind) + "</span> <b>" + esc(cname(t.customerId)) + "</b> — " + esc(t.text) + "</div>";
      }).join("") || "<p>Nothing yet.</p>");
  };
  R.templates = function () {
    var who = cust(window._cms4tpl) || db.customers[0];
    var h = head("📝 Message templates")
      + "<div class=\"grid\"><div><label for=\"tp4who\">Preview for customer</label><select id=\"tp4who\" onchange=\"CMS4.tplWho()\">" + custOptions(who && who.id) + "</select></div></div>"
      + "<h3>➕ New template</h3><div class=\"grid\"><div><label for=\"tp4name\">Template name</label><input id=\"tp4name\"></div></div>"
      + "<label for=\"tp4body\">Message — use {name} and {business}</label><textarea id=\"tp4body\" rows=\"3\"></textarea>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.addTemplate()\">Save template</button><h3>Your templates</h3>";
    h += db.templates.map(function (t) {
      var preview = t.body.replace(/\{name\}/g, who ? who.name.replace("Sample — ", "") : "Customer").replace(/\{business\}/g, "Your Business");
      return "<div class=\"card\"><b>" + esc(t.name) + "</b><br>" + esc(preview)
        + "<br><button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.copyTemplate('" + esc(t.id) + "')\">Copy</button>"
        + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.delTemplate('" + esc(t.id) + "')\">Delete</button></div>";
    }).join("") || "<p>No templates yet.</p>";
    return h + "<p class=\"note\">Sending a template needs opt-in + calculation + approval (Segments page). Direct channel send: <b>Coming Soon</b> until connected.</p>";
  };
  R.reports = function () {
    var won = db.deals.filter(function (d) { return d.stage === "Won"; });
    var lost = db.deals.filter(function (d) { return d.stage === "Lost"; });
    var h = head("📊 Reports + CSV export")
      + "<div class=\"grid\">"
      + [["Customers", db.customers.length], ["Opted in", db.customers.filter(function (c) { return c.optin; }).length],
         ["Deals won", won.length + " · " + money(won.reduce(function (a, d) { return a + Number(d.value || 0); }, 0))],
         ["Deals lost", lost.length], ["Open tasks", db.tasks.filter(function (t) { return !t.done; }).length],
         ["Open tickets", db.tickets.filter(function (t) { return t.status !== "Resolved"; }).length]]
        .map(function (c) { return "<div class=\"card\"><b style=\"font-size:22px;color:var(--cms-heading,#641726)\">" + c[1] + "</b><br>" + c[0] + "</div>"; }).join("")
      + "</div><h3>Forecast by stage</h3><p class=\"note\"><span>Weighted forecast</span>: <b>" + money(forecast().total) + "</b> · <span>Closing this month</span>: <b>" + money(forecast().closing) + "</b></p>"
      + "<table><tr><th>Stage</th><th>Deals</th><th>Value</th><th>Probability</th><th>Weighted value</th></tr>"
      + STAGES.filter(function (s) { return s !== "Won" && s !== "Lost"; }).map(function (s) {
        var ds = db.deals.filter(function (d) { return d.stage === s; });
        var tot = ds.reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
        return "<tr><td>" + s + "</td><td>" + ds.length + "</td><td>" + money(tot) + "</td><td>" + (PROB[s] || 0) + "%</td><td>" + money(Math.round(tot * (PROB[s] || 0) / 100)) + "</td></tr>";
      }).join("") + "</table><p class=\"note\">Forecast counts open deals only — Won and Lost are excluded.</p><h3>⬇ Download CSV</h3>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.exportCustomers()\">Customers CSV</button>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.exportDeals()\">Deals CSV</button>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.exportTasks()\">Tasks CSV</button>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.exportTickets()\">Tickets CSV</button>"
      + "<button type=\"button\" class=\"btn ghost\" onclick=\"CMS4.exportForecast()\">Weighted forecast</button> <span class=\"badge\">Free</span>";
    return h;
  };
  R.approvals = function () {
    var h = head("✅ Approvals — calculation first, then your decision")
      + (db.approvals.map(function (a) {
        return "<div class=\"card\"><b>" + esc(a.title) + "</b><br>" + esc(a.at) + " · " + esc(a.count) + " opted-in customers × "
          + money(a.rate) + " = <b>" + money(a.total) + "</b> · <span class=\"badge warn\">" + escHtml(a.status) + "</span>"
          + (a.status === "Waiting"
            ? "<br><button type=\"button\" class=\"btn\" onclick=\"CMS4.decide('" + a.id + "','Approved')\">Approve</button>"
              + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.decide('" + a.id + "','Rejected')\">Reject</button>" : "")
          + "</div>";
      }).join("") || "<p>No approvals yet. Create one from the Segments page.</p>")
      + "<p class=\"note\">Approved ≠ sent. Wallet deduction + live sending start only when the channel is connected — <b>Coming Soon</b>, never faked.</p>";
    return h;
  };
  R.sources = function () {
    var counts = { consented: 0, uploaded: 0, extractor: 0 };
    db.customers.forEach(function (c) { if (counts[c.source] != null) counts[c.source]++; });
    return head("📥 Contact sources — kept separate, never mixed")
      + "<div class=\"grid\">"
      + "<div class=\"card\"><b style=\"font-size:22px;color:var(--cms-heading,#641726)\">" + counts.consented + "</b><br>Consented (phone / Gmail) — import: Coming Soon</div>"
      + "<div class=\"card\"><b style=\"font-size:22px;color:var(--cms-heading,#641726)\">" + counts.uploaded + "</b><br>Uploaded sheets</div>"
      + "<div class=\"card\"><b style=\"font-size:22px;color:var(--cms-heading,#641726)\">" + counts.extractor + "</b><br>Public business listings — extractor: Coming Soon</div></div>"
      + "<h3>Import wizard — preview first, then approve</h3>"
      + "<p class=\"note\">CSV columns: name, phone, city, tag (header row optional, quoted commas supported). Nothing is imported until you confirm.</p>"
      + "<textarea id=\"src4csv\" rows=\"5\" placeholder=\"Ali Khan,+92 300 1234567,Lahore,VIP\">" + esc(window._cms10csv || "") + "</textarea>"
      + "<p class=\"note\">Imported customers start with <b>no opt-in</b>. Messaging needs their permission first.</p>"
      + "<button type=\"button\" class=\"btn\" onclick=\"CMS4.importCsv()\">Preview import</button> <span id=\"src4msg\"></span>"
      + importPreviewHtml();
  };

  function importPreviewHtml() {
    var p = window._cms10import;
    if (!p) return "";
    return "<div class=\"card\"><b>Preview import</b><br><span>Rows ready</span>: <b>" + p.ready.length + "</b>"
      + " · <span>Duplicates skipped</span>: <b>" + p.dup + "</b> · <span>Invalid rows skipped</span>: <b>" + p.invalid + "</b>"
      + (p.truncated ? "<br><span class=\"badge warn\">Only first 5,000 rows previewed — " + p.truncated + " extra rows were not read. Split the file and import again.</span>" : "")
      + p.ready.slice(0, 10).map(function (r) { return "<br>" + esc(r.name) + " · " + esc(r.phone) + " · " + esc(r.city) + " · " + esc(r.tag); }).join("")
      + "<br><button type=\"button\" class=\"btn\" onclick=\"CMS4.confirmImport()\">Confirm import</button>"
      + "<button type=\"button\" class=\"btn danger\" onclick=\"CMS4.cancelImport()\">Cancel</button></div>";
  }
  function render() {
    db.customers.forEach(function (c) { c.score = scoreCustomer(c).score; });
    var main = document.querySelector(".main") || document.body;
    var box = document.getElementById("cms4ws");
    if (!box) { box = document.createElement("section"); box.id = "cms4ws"; main.insertBefore(box, main.firstChild); }
    box.innerHTML = R[page]();
    try {
      if ((page === "dashboard" || page === "tasks") && window.Notification && Notification.permission === "granted"
          && !sessionStorage.getItem("cms10_reminded")) {
        var due = reminderTasks().filter(function (t) { return t.due <= today(0); });
        if (due.length) { new Notification("CMS reminders", { body: due.length + " follow-up(s) due. Open Tasks." }); sessionStorage.setItem("cms10_reminded", "1"); }
      }
    } catch (e) {}
  }
  window.CMS4 = {
    refresh: function () {
      try { var d = JSON.parse(localStorage.getItem(KEY) || "null");
        if (d && Array.isArray(d.customers)) { db = d;
          ["deals","tasks","tickets","timeline","templates","forms","segments","rules","approvals","submissions","runs"].forEach(function (k) { if (!Array.isArray(db[k])) db[k] = []; });
        } } catch (e) {}
      render();
    },
    search: function () { window._cms4q = val("c4q"); render(); },
    addCustomer: function () {
      if (!val("c4name")) { say("Write the customer name first."); return; }
      if (val("c4phone") && normPhone(val("c4phone")).length < 7) { say("Check the phone number — it looks too short."); return; }
      if (val("c4source") === "extractor" && val("c4optin") === "1") { say("A public listing is not opt-in. Save with No opt-in until the customer gives permission."); return; }
      if (val("c4source") === "consented" && val("c4optin") !== "1") { say("Consented source needs opt-in Yes. If permission was not given, choose Uploaded sheet with No opt-in."); return; }
      if (val("c4optin") === "1" && !confirm("Only save opt-in Yes if this customer gave you permission to message them. Continue?")) return;
      var dupPhone = normPhone(val("c4phone"));
      if (dupPhone.length >= 7 && db.customers.some(function (x) { return normPhone(x.phone) === dupPhone; })) {
        say("Duplicate check: this phone already exists — open that customer or merge duplicates below."); return;
      }
      if (val("c4city") && db.customers.some(function (x) { return x.name.trim().toLowerCase() === val("c4name").toLowerCase() && String(x.city || "").trim().toLowerCase() === val("c4city").toLowerCase(); })) {
        say("Duplicate check: same name and city already exists — open that customer or merge duplicates below."); return;
      }
      var c = { id: uid(), name: val("c4name"), phone: val("c4phone"), city: val("c4city"), tag: val("c4tag"),
        source: val("c4source"), optin: val("c4optin") === "1", score: 50, value: 0 };
      c.score = scoreCustomer(c).score;
      db.customers.unshift(c); log(c.id, "note", "Customer added (" + c.source + ")."); save(); render(); say("Customer added.");
    },
    delCustomer: function (id) { var c = cust(id); if (!c) return; if (!confirm("Delete " + c.name + " and their deals, tasks, tickets and timeline? This cannot be undone.")) return;
      ["deals","tasks","tickets","timeline"].forEach(function (k) { db[k] = db[k].filter(function (x) { return x.customerId !== id; }); });
      db.customers = db.customers.filter(function (x) { return x.id !== id; }); if (selCust === id) selCust = ""; save(); render(); say("Customer deleted."); },
    open360: function (id) { selCust = id; render(); },
    addNote: function (id) { if (!val("c4note")) return; log(id, "note", val("c4note")); save(); render(); say("Note saved on timeline."); },
    toggleOptin: function (id) { var c = cust(id); if (c && !c.optin && !confirm("Only mark opted in if this customer gave you permission to message them. Continue?")) return; if (c) { c.optin = !c.optin; if (c.optin && c.source === "extractor") c.source = "consented"; log(id, "note", c.optin ? "Opt-in recorded." : "Opt-in removed."); c.score = scoreCustomer(c).score; save(); render(); } },
    addDeal: function () {
      if (!val("d4title")) { say("Write the deal title first."); return; }
      if (!cust(val("d4cust"))) { say("Add a customer first, then create the deal."); return; }
      if (!(Number(val("d4value") || 0) >= 0)) { say("Deal value cannot be negative."); return; }
      var d = { id: uid(), title: val("d4title"), customerId: val("d4cust"), value: Number(val("d4value") || 0), stage: STAGES.indexOf(val("d4stage")) > -1 ? val("d4stage") : "New", close: val("d4close") };
      db.deals.unshift(d); log(d.customerId, "deal", "Deal created: " + d.title + " (" + d.stage + ")."); var cc = cust(d.customerId); if (cc) cc.score = scoreCustomer(cc).score; save(); render(); say("Deal added.");
    },
    drop: function (ev, stage) {
      ev.preventDefault(); var id = ev.dataTransfer.getData("text");
      var d = db.deals.find(function (x) { return x.id === id; });
      if (d && d.stage !== stage) { d.stage = stage; log(d.customerId, "deal", "Deal moved to " + stage + ": " + d.title); var cc = cust(d.customerId); if (cc) cc.score = scoreCustomer(cc).score; save(); render(); }
    },
    moveDeal: function (id, dir) {
      var d = db.deals.find(function (x) { return x.id === id; }); if (!d) return;
      var i = Math.min(STAGES.length - 1, Math.max(0, STAGES.indexOf(d.stage) + dir));
      d.stage = STAGES[i]; log(d.customerId, "deal", "Deal moved to " + d.stage + ": " + d.title);
      var cc = cust(d.customerId); if (cc) cc.score = scoreCustomer(cc).score; save(); render();
    },
    delDeal: function (id) { if (!confirm("Delete this deal? This cannot be undone.")) return; db.deals = db.deals.filter(function (d) { return d.id !== id; }); save(); render(); },
    addSegment: function () {
      if (!val("s4name")) { say("Write the segment name first."); return; }
      if (val("s4field") !== "optin" && !val("s4value")) { say("Write the segment value first."); return; }
      db.segments.unshift({ id: uid(), name: val("s4name"), field: val("s4field"), value: val("s4value") }); save(); render(); say("Segment created — filter applied below.");
    },
    delSegment: function (id) { if (!confirm("Delete this segment? This cannot be undone.")) return; db.segments = db.segments.filter(function (s) { return s.id !== id; }); save(); render(); },
    calcSegment: function (id) {
      var s = db.segments.find(function (x) { return x.id === id; }); if (!s) return;
      var opt = db.customers.filter(function (c) { return matchSegment(s, c) && c.optin; }).length;
      var rate = Number((document.getElementById("rate-" + id) || {}).value || 0);
      if (!(rate > 0)) { say("Write a rate above zero, then calculate."); return; }
      window._cms10calc = window._cms10calc || {}; window._cms10calc[id] = { opt: opt, rate: rate, total: opt * rate };
      document.getElementById("calc-" + id).innerHTML = "<b>" + opt + " opted-in × " + money(rate) + " = " + money(opt * rate)
        + "</b> (prepaid wallet; balance checked before any real send)";
    },
    approveSegment: function (id) {
      var s = db.segments.find(function (x) { return x.id === id; }); if (!s) return;
      if (!document.getElementById("appr-" + id).checked) { say("Tick the approval box first — nothing moves without your approval."); return; }
      var opt = db.customers.filter(function (c) { return matchSegment(s, c) && c.optin; }).length;
      var rate = Number((document.getElementById("rate-" + id) || {}).value || 0);
      var calc = (window._cms10calc || {})[id];
      if (!opt) { say("No opted-in customers in this segment — nothing to approve."); return; }
      if (!calc || calc.opt !== opt || calc.rate !== rate) { say("Tap Full calculation first and check the total, then approve."); return; }
      db.approvals.unshift({ id: uid(), title: "Send to segment: " + s.name, count: opt, rate: rate, total: opt * rate, status: "Waiting", at: today(0), segmentId: s.id });
      save(); render(); say("Saved to Approvals. Not sent — live channel is Coming Soon until connected.");
    },
    decide: function (id, status) {
      var a = db.approvals.find(function (x) { return x.id === id; }); if (!a || a.status !== "Waiting") return;
      if (status === "Approved") {
        var count = Number(a.count || 0), rate = Number(a.rate || 0);
        if (!(count > 0) || !(rate > 0) || Number(a.total || 0) !== count * rate) { say("Calculation does not match — create a fresh calculation from Segments. Nothing approved."); return; }
        var nowOpt = null;
        if (a.segmentId) { var seg = db.segments.find(function (x) { return x.id === a.segmentId; });
          if (!seg) { say("Segment was deleted — create a fresh calculation. Nothing approved."); return; }
          nowOpt = db.customers.filter(function (c) { return matchSegment(seg, c) && c.optin; }).length; }
        else if (a.scope === "all_optin") nowOpt = db.customers.filter(function (c) { return c.optin; }).length;
        if (nowOpt !== null && nowOpt !== count) { say("Opted-in count changed (" + count + " → " + nowOpt + ") — tap Full calculation again. Nothing approved."); return; }
        if (!confirm("Full calculation: " + count + " opted-in customers x " + money(rate) + " = " + money(count * rate) + ". Approve? Nothing is sent yet.")) return;
      }
      a.status = status; save(); render();
      say(status === "Approved" ? "Approved. Sending starts when the channel is connected — not faked." : "Rejected. Nothing will be sent.");
    },
    addForm: function () {
      if (!val("f4name")) { say("Write the form name first."); return; }
      db.forms.unshift({ id: uid(), name: val("f4name"), fields: [{ label: "Name", type: "text" }, { label: "Phone", type: "tel" }] });
      save(); render(); say("Form created — add fields, then test the preview.");
    },
    addField: function (id) {
      var f = db.forms.find(function (x) { return x.id === id; }); if (!f || !val("fl-" + id)) { say("Write the field label first."); return; }
      f.fields.push({ label: val("fl-" + id), type: val("ft-" + id) }); save(); render();
    },
    delForm: function (id) { if (!confirm("Delete this form? Submissions stay saved.")) return; db.forms = db.forms.filter(function (f) { return f.id !== id; }); save(); render(); },
    submitForm: function (id) {
      var f = db.forms.find(function (x) { return x.id === id; }); if (!f) return;
      var vals = f.fields.map(function (fd, i) { return fd.label + ": " + val("fv-" + id + "-" + i); });
      var nameField = f.fields.findIndex(function (fd) { return fd.type === "text" && /name/i.test(fd.label); });
      var name = (nameField > -1 ? val("fv-" + id + "-" + nameField) : val("fv-" + id + "-0")) || "";
      if (!name) { say("Write your name first — the form needs a name."); return; }
      var phoneField = f.fields.findIndex(function (fd) { return fd.type === "tel"; });
      var phone = phoneField > -1 ? val("fv-" + id + "-" + phoneField) : "";
      if (phone && normPhone(phone).length < 7) { say("Check the phone number — it looks too short."); return; }
      var emailField = f.fields.findIndex(function (fd) { return fd.type === "email"; });
      var email = emailField > -1 ? val("fv-" + id + "-" + emailField) : "";
      if (email && email.indexOf("@") < 1) { say("Check the email address."); return; }
      var opted = document.getElementById("fopt-" + id).checked;
      var c = phone && normPhone(phone).length >= 7 ? db.customers.find(function (x) { return normPhone(x.phone) === normPhone(phone); }) : null;
      var existed = !!c;
      if (c) { if (opted) { c.optin = true; if (c.source === "extractor") c.source = "consented"; } if (email && !c.email) c.email = email; c.score = scoreCustomer(c).score; }
      else { c = { id: uid(), name: name, phone: phone, email: email, city: "", tag: "Form lead",
        source: opted ? "consented" : "uploaded", optin: opted, score: 55, value: 0 };
        c.score = scoreCustomer(c).score; db.customers.unshift(c); }
      db.submissions.unshift({ id: uid(), formId: id, customerId: c.id, at: today(0), summary: f.name + " — " + vals.join(" · ") });
      log(c.id, "note", "Lead form submitted: " + f.name + (c.optin ? " (opted in)" : " (no opt-in)"));
      db.rules.filter(function (r) { return r.active && r.trigger === "new_lead" && r.action === "create_task"; }).forEach(function (r) {
        var title = r.name + ": " + c.name;
        if (!db.tasks.some(function (x) { return !x.done && x.customerId === c.id && x.title === title; }))
          db.tasks.unshift({ id: uid(), title: title, customerId: c.id, due: today(r.delay || 0), done: false, priority: "High" });
      });
      save(); render(); say("Submitted — " + (existed ? "existing customer updated" : "customer created") + (c.optin ? " with opt-in." : " (no opt-in, cannot message yet)."));
    },
    addRule: function () {
      if (!val("a4name")) { say("Write the rule name first."); return; }
      var rate = Number(val("a4rate") || 0);
      if (val("a4action") === "request_approval" && !(rate > 0)) { say("Write a rate above zero for the message calculation."); return; }
      db.rules.unshift({ id: uid(), name: val("a4name"), trigger: val("a4trigger"), action: val("a4action"), delay: Math.min(365, Math.max(0, Number(val("a4delay") || 0) || 0)), rate: rate > 0 ? rate : 5, active: true });
      save(); render(); say("Rule created.");
    },
    toggleRule: function (id) { var r = db.rules.find(function (x) { return x.id === id; }); if (r) r.active = !r.active; save(); render(); },
    delRule: function (id) { if (!confirm("Delete this automation rule?")) return; db.rules = db.rules.filter(function (r) { return r.id !== id; }); save(); render(); },
    runRule: function (id) {
      var r = db.rules.find(function (x) { return x.id === id; }); if (!r) return;
      if (!r.active) { say("Rule is off — turn it on first."); return; }
      var n = 0;
      if (r.action === "create_task") {
        db.customers.forEach(function (c) {
          var title = r.name + ": " + c.name;
          if (db.tasks.some(function (x) { return !x.done && x.customerId === c.id && x.title === title; })) return;
          db.tasks.unshift({ id: uid(), title: title, customerId: c.id, due: today(r.delay || 0), done: false, priority: "Medium" }); n++;
        });
        db.runs.unshift({ id: uid(), at: today(0), text: r.name + " — created " + n + " follow-up tasks (duplicates skipped)." });
      } else {
        var opt = db.customers.filter(function (c) { return c.optin; }).length;
        if (!opt) { say("No opted-in customers — nothing to prepare."); return; }
        var rate = Number(r.rate || 5);
        if (!(rate > 0)) { say("This rule has no valid rate — delete and recreate it with a rate above zero."); return; }
        if (!confirm("Full calculation: " + opt + " opted-in customers x " + money(rate) + " = " + money(opt * rate) + ". Prepare this for approval? Nothing is sent yet.")) { say("Cancelled — nothing prepared."); return; }
        db.approvals.unshift({ id: uid(), title: "Automation: " + r.name, count: opt, rate: rate, total: opt * rate, status: "Waiting", at: today(0), scope: "all_optin" });
        db.runs.unshift({ id: uid(), at: today(0), text: r.name + " — message prepared for " + opt + " opted-in customers, waiting in Approvals (not sent)." });
      }
      save(); render(); say("Rule ran in this browser. See run log / Tasks / Approvals.");
    },
    addTask: function () {
      if (!val("t4title")) { say("Write the task first."); return; }
      db.tasks.unshift({ id: uid(), title: val("t4title"), customerId: val("t4cust"), due: val("t4due") || today(0), done: false, priority: val("t4pri") });
      save(); render(); say("Task added.");
    },
    doneTask: function (id) {
      var t = db.tasks.find(function (x) { return x.id === id; });
      if (t) { t.done = true; log(t.customerId, "note", "Task done: " + t.title); } save(); render();
    },
    delTask: function (id) { if (!confirm("Delete this task?")) return; db.tasks = db.tasks.filter(function (t) { return t.id !== id; }); save(); render(); },
    addTicket: function () {
      if (!val("k4subject")) { say("Write the ticket subject first."); return; }
      var t = { id: uid(), subject: val("k4subject"), customerId: val("k4cust"), priority: val("k4pri"), status: "Open", due: val("k4due") || today(1) };
      db.tickets.unshift(t); log(t.customerId, "ticket", "Ticket opened: " + t.subject); save(); render(); say("Ticket created.");
    },
    cycleTicket: function (id) {
      var t = db.tickets.find(function (x) { return x.id === id; }); if (!t) return;
      t.status = t.status === "Open" ? "In progress" : t.status === "In progress" ? "Resolved" : "Open";
      log(t.customerId, "ticket", "Ticket " + t.status + ": " + t.subject); var cc = cust(t.customerId); if (cc) cc.score = scoreCustomer(cc).score; save(); render();
    },
    delTicket: function (id) { if (!confirm("Delete this ticket?")) return; db.tickets = db.tickets.filter(function (t) { return t.id !== id; }); save(); render(); },
    filterTimeline: function () { window._cms4tl = val("tl4cust"); render(); },
    addTimeline: function () {
      if (!val("tl4text")) { say("Write what happened first."); return; }
      log(val("tl4who"), val("tl4kind"), val("tl4text")); save(); render(); say("Added to timeline.");
    },
    tplWho: function () { window._cms4tpl = val("tp4who"); render(); },
    addTemplate: function () {
      if (!val("tp4name") || !val("tp4body")) { say("Write template name and message first."); return; }
      db.templates.unshift({ id: uid(), name: val("tp4name"), body: val("tp4body") }); save(); render(); say("Template saved.");
    },
    copyTemplate: function (id) {
      var t = db.templates.find(function (x) { return x.id === id; }); if (!t) return;
      var who = cust(window._cms4tpl) || db.customers[0];
      var text = t.body.replace(/\{name\}/g, who ? who.name.replace("Sample — ", "") : "Customer").replace(/\{business\}/g, "Your Business");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say("Copied: " + text); }, function () { say("Copy failed — select and copy manually: " + text); });
      } else say("Copy is not available here — copy manually: " + text);
    },
    delTemplate: function (id) { if (!confirm("Delete this template?")) return; db.templates = db.templates.filter(function (t) { return t.id !== id; }); save(); render(); },
    importCsv: function () {
      if (!val("src4csv")) { say("Paste CSV lines first (name,phone,city,tag)."); return; }
      window._cms10csv = val("src4csv");
      window._cms10import = parseCsv(val("src4csv"));
      render();
      say("Preview ready — nothing is imported until you confirm.");
    },
    confirmImport: function () {
      var p = window._cms10import; if (!p) { say("Preview import first."); return; }
      var added = 0;
      p.ready.forEach(function (r) {
        if (normPhone(r.phone).length >= 7 && db.customers.some(function (c) { return normPhone(c.phone) === normPhone(r.phone); })) return;
        if (r.city && db.customers.some(function (c) { return c.name.trim().toLowerCase() === r.name.trim().toLowerCase() && String(c.city || "").trim().toLowerCase() === r.city.trim().toLowerCase(); })) return;
        var c = { id: uid(), name: r.name, phone: r.phone, email: r.email || "", city: r.city, tag: r.tag, source: "uploaded", optin: false, score: 30, value: 0 };
        c.score = scoreCustomer(c).score;
        db.customers.unshift(c); added++;
      });
      window._cms10import = null; window._cms10csv = "";
      save(); render();
      say("Imported " + added + " customers (no opt-in). Duplicates skipped: " + p.dup + ". Invalid rows skipped: " + p.invalid + ".");
    },
    cancelImport: function () { window._cms10import = null; render(); say("Import cancelled. Nothing was imported."); },
    recalcScores: function () {
      db.customers.forEach(function (c) { c.score = scoreCustomer(c).score; });
      save(); render(); say("Lead scores recalculated from opt-in, source, deals and activity.");
    },
    mergeDuplicates: function (keepId, dupId) {
      var keep = cust(keepId), dup = cust(dupId);
      if (!keep || !dup || keepId === dupId) return;
      if (!confirm("Merge " + dup.name + " into " + keep.name + "? Deals, tasks, tickets and timeline move to the kept customer.")) return;
      keep.optin = !!(keep.optin || dup.optin);
      keep.value = Math.max(Number(keep.value || 0), Number(dup.value || 0));
      if (!keep.city) keep.city = dup.city;
      if (!keep.phone) keep.phone = dup.phone;
      var tags = [keep.tag, dup.tag].filter(Boolean).join(", ").split(",").map(function (x) { return x.trim(); })
        .filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      keep.tag = tags.join(", ");
      if (keep.optin && (keep.source === "consented" || dup.source === "consented")) keep.source = "consented";
      if (!keep.email && dup.email) keep.email = dup.email;
      ["deals", "tasks", "tickets", "timeline", "submissions"].forEach(function (k) {
        db[k].forEach(function (x) { if (x.customerId === dupId) x.customerId = keepId; });
      });
      db.customers = db.customers.filter(function (c) { return c.id !== dupId; });
      keep.score = scoreCustomer(keep).score;
      log(keepId, "note", "Merged duplicate customer: " + dup.name);
      if (selCust === dupId) selCust = keepId;
      save(); render(); say("Merged into first: " + keep.name);
    },
    snoozeTask: function (id, days) {
      var t = db.tasks.find(function (x) { return x.id === id; }); if (!t) return;
      days = days === 7 ? 7 : 1;
      var base = t.due && t.due > today(0) ? t.due : today(0);
      var d = new Date(base + "T00:00:00"); d.setDate(d.getDate() + days);
      t.snoozeCount = Number(t.snoozeCount || 0) + 1;
      t.due = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      save(); render(); say("Snoozed " + days + (days === 1 ? " day: " : " days: ") + t.title + " → " + t.due);
    },
    globalSearch: function () { window._cms10q = val("g9q"); if (!window._cms10q) { say("Type a name, phone or word first — then Global search shows matching customers, deals, tasks and tickets."); } render(); },
    enableReminders: function () {
      if (!window.Notification) { say("Reminders work while this app is open on this device."); return; }
      say("Asking this browser for reminder permission…");
      Notification.requestPermission().then(function (perm) {
        if (perm === "granted") {
          var due = reminderTasks().filter(function (t) { return t.due <= today(0); }).length;
          new Notification("CMS reminders", { body: due + " follow-up(s) due today or overdue." });
          say("Browser reminders are on for this device.");
        } else say("Reminders work while this app is open on this device.");
      });
    },
    exportForecast: function () {
      csvDownload("cms-forecast.csv", [["Stage", "Deals", "Value", "Probability %", "Weighted value"]]
        .concat(STAGES.filter(function (st) { return st !== "Won" && st !== "Lost"; }).map(function (st) {
          var ds = db.deals.filter(function (d) { return d.stage === st; });
          var tot = ds.reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
          return [st, ds.length, tot, PROB[st] || 0, Math.round(tot * (PROB[st] || 0) / 100)];
        })));
    },
    exportCustomers: function () {
      csvDownload("cms-customers.csv", [["Name", "Phone", "Email", "City", "Tag", "Source", "Opt-in", "Score", "Lifetime value"]]
        .concat(db.customers.map(function (c) { return [c.name, c.phone, c.email || "", c.city, c.tag, c.source, c.optin ? "yes" : "no", c.score, c.value]; })));
    },
    exportDeals: function () {
      csvDownload("cms-deals.csv", [["Deal", "Customer", "Stage", "Value"]]
        .concat(db.deals.map(function (d) { return [d.title, cname(d.customerId), d.stage, d.value]; })));
    },
    exportTasks: function () {
      csvDownload("cms-tasks.csv", [["Task", "Customer", "Due", "Priority", "Done"]]
        .concat(db.tasks.map(function (t) { return [t.title, cname(t.customerId), t.due, t.priority, t.done ? "yes" : "no"]; })));
    },
    exportTickets: function () {
      csvDownload("cms-tickets.csv", [["Subject", "Customer", "Priority", "Status", "Reply by"]]
        .concat(db.tickets.map(function (t) { return [t.subject, cname(t.customerId), t.priority, t.status, t.due]; })));
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();

/* ===== CMS v15: Licence & White-Label state, social-customer helpers,
   saved views / report presets, browser backup. Data keys kept:
   cms4_db (workspace) untouched; new state in cms15_state with
   migrate-defaults so older browsers keep working. Prices are never
   hard-coded here — the owner sets them; calculation + approval first.
   Payment + server licence enforcement: connection phase (honest). */
(function(){
  "use strict";
  var KEY="cms15_state";
  function today(off){var d=new Date();d.setDate(d.getDate()+(off||0));return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function uid(p){return (p||"id")+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
  function licenceId(){var c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",o="";for(var i=0;i<6;i++)o+=c.charAt(Math.floor(Math.random()*c.length));return "BRL-CMS-"+o;}
  function defaults(){return {
    licence:{id:licenceId(),type:"direct",status:"Not started",start:"",expiry:"",trialUsed:false,periodMonths:1,clientTier:"",ownerPrice:"",history:[]},
    whiteLabel:{brand:"",initials:"",color:"#7a1f2b",hideBranding:false,clients:[],activeClient:""},
    savedViews:[],reportPresets:[
      {id:"preset-social",name:"Social leads this week",focus:"social"},
      {id:"preset-pipeline",name:"Pipeline by stage",focus:"pipeline"},
      {id:"preset-followup",name:"Follow-ups due",focus:"followup"}],
    sync:{lastBackup:"",lastImport:""}
  };}
  function merge(d,def){if(!d||typeof d!=="object")return def;Object.keys(def).forEach(function(k){
    if(def[k]&&typeof def[k]==="object"&&!Array.isArray(def[k]))d[k]=merge(d[k],def[k]);
    else if(d[k]===undefined)d[k]=def[k];});return d;}
  function load(){var d=null;try{d=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){}
    d=merge(d,defaults());
    if(!/^BRL-CMS-[A-Z0-9]{6}$/.test(d.licence.id||""))d.licence.id=licenceId();
    ["savedViews","reportPresets"].forEach(function(k){if(!Array.isArray(d[k]))d[k]=defaults()[k];});
    if(!Array.isArray(d.whiteLabel.clients))d.whiteLabel.clients=[];
    if(!Array.isArray(d.licence.history))d.licence.history=[];
    /* v16 migration: v15 defaults showed Trial+dates before trial was started */
    if(d.licence.status==="Trial"&&!d.licence.trialUsed&&!d.licence.history.length){
      d.licence.status="Not started";d.licence.start="";d.licence.expiry="";}
    return d;}
  function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true;}catch(e){return false;}}
  function licenceStatus(l){l=l||load().licence;
    if(l.status==="Locked")return "Locked";
    if(l.expiry&&l.expiry<today(0))return "Expired";
    return ["Not started","Trial","Active","Expired","Locked"].indexOf(l.status)>-1?l.status:"Not started";}
  var CHANNELS={whatsapp:"WhatsApp",facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",youtube:"YouTube",linkedin:"LinkedIn",website:"Website","walk-in":"Walk-in",referral:"Referral",campaign:"Campaign",other:"Other"};
  var SOCIAL=["whatsapp","facebook","instagram","tiktok","youtube","linkedin"];
  function socialOf(c){c=c||{};var cf=(c.custom_fields&&typeof c.custom_fields==="object")?c.custom_fields:{};
    var so=(cf.social&&typeof cf.social==="object")?cf.social:(c.social&&typeof c.social==="object"?c.social:{});
    return {channel:String(so.channel||c.source||""),handle:String(so.handle||""),profile:String(so.profile||""),
      consent:String(so.consent||(c.opt_in?"consented":"pending")),proof:String(so.proof||""),
      consentDate:String(so.consentDate||""),lastInteraction:String(so.lastInteraction||""),
      lastCustomerMessageAt:String(so.lastCustomerMessageAt||""),stage:String(so.stage||"new")};}
  function windowState(so){ /* 24h window from last CUSTOMER message */
    if(!so||!so.lastCustomerMessageAt)return{state:"unknown",label:"24h window: not recorded",hoursLeft:null};
    var t=new Date(so.lastCustomerMessageAt).getTime();if(isNaN(t))return{state:"unknown",label:"24h window: not recorded",hoursLeft:null};
    var left=(t+24*3600*1000-Date.now())/3600000;
    if(left<=0)return{state:"closed",label:"24h window: Closed",hoursLeft:0};
    if(left<=4)return{state:"closing",label:"24h window: Open — closing soon ("+left.toFixed(1)+"h left)",hoursLeft:left};
    return{state:"open",label:"24h window: Open ("+left.toFixed(1)+"h left)",hoursLeft:left};}
  function isSocial(c){var so=socialOf(c);return SOCIAL.indexOf(so.channel)>-1||!!so.handle;}
  function copyText(text,cb){function done(ok){if(cb)cb(ok);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true);},function(){fallback();});}
    else fallback();
    function fallback(){try{var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
      document.body.appendChild(ta);ta.select();var ok=document.execCommand("copy");ta.remove();done(!!ok);}catch(e){done(false);}}}
  function backupData(){var out={app:"CMS by Branleash",version:"cms17",exportedAt:new Date().toISOString(),note:"Browser workspace + licence/white-label/views. Signed-in account records stay in your account — export customers from the Customers page too."};
    try{out.cms4_db=JSON.parse(localStorage.getItem("cms4_db")||"null");}catch(e){out.cms4_db=null;}
    out.cms15_state=load();return out;}
  function exportBackup(){var d=load();d.sync.lastBackup=new Date().toISOString();save(d);
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(backupData(),null,2)],{type:"application/json"}));
    a.download="cms-backup-"+today(0)+".json";document.body.appendChild(a);a.click();a.remove();}
  function importBackup(obj){if(!obj||typeof obj!=="object")return"That file is not a CMS backup.";
    if(!obj.cms4_db&&!obj.cms15_state)return"No CMS data found in that file — nothing changed.";
    if(obj.cms4_db){if(!Array.isArray(obj.cms4_db.customers))return"Backup customer list is damaged — nothing changed.";
      try{var cur=localStorage.getItem("cms4_db");if(cur)localStorage.setItem("cms4_db_backup_"+Date.now(),cur);
      localStorage.setItem("cms4_db",JSON.stringify(obj.cms4_db));}catch(e){return"Browser storage is full — import stopped.";}}
    if(obj.cms15_state){var d=merge(obj.cms15_state,defaults());d.sync.lastImport=new Date().toISOString();save(d);}
    return "";}
  function applyWhiteLabel(){var d=load(),w=d.whiteLabel;
    document.querySelectorAll(".sidebar .brand").forEach(function(el){
      if(el.dataset.cmsOrigBrand===undefined)el.dataset.cmsOrigBrand=el.textContent;
      el.textContent=(w.hideBranding&&w.brand)?((w.initials?w.initials+" ":"")+w.brand):el.dataset.cmsOrigBrand;});
    document.querySelectorAll(".sidebar").forEach(function(el){
      if(w.hideBranding&&w.brand&&w.color&&/^#[0-9a-fA-F]{6}$/.test(w.color)){
        el.style.background=w.color;
        var n=parseInt(w.color.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
        el.style.color=((0.299*r+0.587*g+0.114*b)>160)?"#1a1a1a":"#ffffff";
      }else{el.style.background="";el.style.color="";}});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyWhiteLabel);
  else applyWhiteLabel();
  window.CMS15={today:today,uid:uid,load:load,save:save,licenceStatus:licenceStatus,
    CHANNELS:CHANNELS,SOCIAL:SOCIAL,socialOf:socialOf,windowState:windowState,isSocial:isSocial,
    copyText:copyText,exportBackup:exportBackup,importBackup:importBackup,applyWhiteLabel:applyWhiteLabel};
})();
