/* CMS by Branleash v32 — Ask AI in every module.
   One command box on every page (physical right side, above Hub/Support).
   Commands run for real on this device's CMS workspace (cms4_db, the same
   store Customer 360 / Pipeline / Segments / Forms / Automation / Tasks /
   Tickets / Reports use). Calculations answer immediately with the full
   working shown. Anything that writes, deletes, sends or spends first
   shows a plain preview and runs only after the customer presses Approve.
   Live sending, cloud sync and real payment stay Coming Soon — a send
   command becomes an approval draft, never a fake send. */
(function () {
  "use strict";
  var VERSION = "CMS v32";
  var KEY = "cms4_db";
  var STAGES = ["New", "Contacted", "Qualified", "Quoted", "Negotiation", "Won", "Lost"];
  var PROB = { New: 10, Contacted: 25, Qualified: 40, Quoted: 60, Negotiation: 75, Won: 100, Lost: 0 };

  /* ---- panel UI strings, 15 languages (selected language stays pure) ---- */
  var L = {
    en: { ask: "Ask AI", run: "Run", approve: "Approve", cancel: "Cancel", ph: "Type a command… e.g. create customer Ali phone 03001234567 city Lahore",
      intro: "I work inside this module on your real CMS data in this browser. Calculations answer at once. Anything that creates, changes, deletes, sends or spends asks your approval first.",
      preview: "Please check, then approve:", done: "Done.", cancelled: "Cancelled — nothing changed.", help: "Try one of these:" },
    ur: { ask: "AI سے پوچھیں", run: "چلائیں", approve: "منظور کریں", cancel: "منسوخ کریں", ph: "حکم لکھیں… مثلاً create customer Ali phone 03001234567 city Lahore",
      intro: "میں اسی ماڈیول میں آپ کے اصل CMS ڈیٹا پر کام کرتا ہوں۔ حساب فوراً ملتا ہے۔ جو کام کچھ بنائے، بدلے، حذف کرے، بھیجے یا خرچ کرے، اس سے پہلے آپ کی منظوری لی جاتی ہے۔",
      preview: "براہ کرم دیکھ کر منظور کریں:", done: "ہو گیا۔", cancelled: "منسوخ — کچھ نہیں بدلا۔", help: "ان میں سے ایک آزمائیں:" },
    ar: { ask: "اسأل الذكاء الاصطناعي", run: "تنفيذ", approve: "موافقة", cancel: "إلغاء", ph: "اكتب أمرًا… مثال: create customer Ali phone 03001234567 city Lahore",
      intro: "أعمل داخل هذه الوحدة على بيانات CMS الحقيقية في هذا المتصفح. الحسابات تجيب فورًا. أي إنشاء أو تغيير أو حذف أو إرسال أو إنفاق يطلب موافقتك أولًا.",
      preview: "يرجى المراجعة ثم الموافقة:", done: "تم.", cancelled: "أُلغي — لم يتغير شيء.", help: "جرّب أحد هذه:" },
    fa: { ask: "از هوش مصنوعی بپرسید", run: "اجرا", approve: "تأیید", cancel: "لغو", ph: "دستور بنویسید… مثلاً create customer Ali phone 03001234567 city Lahore",
      intro: "من در همین ماژول روی داده واقعی CMS شما در این مرورگر کار می‌کنم. محاسبه‌ها فوراً پاسخ داده می‌شوند. هر ساختن، تغییر، حذف، ارسال یا هزینه ابتدا تأیید شما را می‌خواهد.",
      preview: "لطفاً بررسی و تأیید کنید:", done: "انجام شد.", cancelled: "لغو شد — چیزی تغییر نکرد.", help: "یکی از این‌ها را امتحان کنید:" },
    hi: { ask: "AI से पूछें", run: "चलाएँ", approve: "मंज़ूर करें", cancel: "रद्द करें", ph: "कमांड लिखें… जैसे create customer Ali phone 03001234567 city Lahore",
      intro: "मैं इसी मॉड्यूल में इस ब्राउज़र के आपके असली CMS डेटा पर काम करता हूँ। हिसाब तुरंत मिलता है। जो काम बनाए, बदले, हटाए, भेजे या खर्च करे, उससे पहले आपकी मंज़ूरी ली जाती है।",
      preview: "कृपया देखकर मंज़ूर करें:", done: "हो गया।", cancelled: "रद्द — कुछ नहीं बदला।", help: "इनमें से एक आज़माएँ:" },
    bn: { ask: "AI-কে জিজ্ঞাসা করুন", run: "চালান", approve: "অনুমোদন", cancel: "বাতিল", ph: "কমান্ড লিখুন… যেমন create customer Ali phone 03001234567 city Lahore",
      intro: "আমি এই মডিউলেই এই ব্রাউজারে আপনার আসল CMS ডেটায় কাজ করি। হিসাব সঙ্গে সঙ্গে পাওয়া যায়। তৈরি, পরিবর্তন, মুছে ফেলা, পাঠানো বা খরচের আগে আপনার অনুমোদন নেওয়া হয়।",
      preview: "দেখে অনুমোদন করুন:", done: "হয়ে গেছে।", cancelled: "বাতিল — কিছু বদলায়নি।", help: "এর একটি চেষ্টা করুন:" },
    es: { ask: "Preguntar a la IA", run: "Ejecutar", approve: "Aprobar", cancel: "Cancelar", ph: "Escribe un comando… ej. create customer Ali phone 03001234567 city Lahore",
      intro: "Trabajo dentro de este módulo con tus datos reales de CMS en este navegador. Los cálculos responden al instante. Crear, cambiar, eliminar, enviar o gastar pide primero tu aprobación.",
      preview: "Revisa y aprueba:", done: "Hecho.", cancelled: "Cancelado: nada cambió.", help: "Prueba uno de estos:" },
    fr: { ask: "Demander à l'IA", run: "Exécuter", approve: "Approuver", cancel: "Annuler", ph: "Tapez une commande… ex. create customer Ali phone 03001234567 city Lahore",
      intro: "Je travaille dans ce module sur vos vraies données CMS dans ce navigateur. Les calculs répondent aussitôt. Créer, modifier, supprimer, envoyer ou dépenser demande d'abord votre approbation.",
      preview: "Vérifiez puis approuvez :", done: "Terminé.", cancelled: "Annulé — rien n'a changé.", help: "Essayez l'une de celles-ci :" },
    pt: { ask: "Perguntar à IA", run: "Executar", approve: "Aprovar", cancel: "Cancelar", ph: "Digite um comando… ex. create customer Ali phone 03001234567 city Lahore",
      intro: "Trabalho neste módulo com os seus dados reais do CMS neste navegador. Os cálculos respondem na hora. Criar, alterar, excluir, enviar ou gastar pede primeiro a sua aprovação.",
      preview: "Confira e aprove:", done: "Pronto.", cancelled: "Cancelado — nada mudou.", help: "Experimente um destes:" },
    tr: { ask: "Yapay zekâya sor", run: "Çalıştır", approve: "Onayla", cancel: "Vazgeç", ph: "Komut yazın… örn. create customer Ali phone 03001234567 city Lahore",
      intro: "Bu modülde, bu tarayıcıdaki gerçek CMS verilerinizle çalışırım. Hesaplar anında cevaplanır. Oluşturma, değiştirme, silme, gönderme veya harcama önce onayınızı ister.",
      preview: "Kontrol edip onaylayın:", done: "Tamam.", cancelled: "Vazgeçildi — hiçbir şey değişmedi.", help: "Bunlardan birini deneyin:" },
    id: { ask: "Tanya AI", run: "Jalankan", approve: "Setujui", cancel: "Batal", ph: "Ketik perintah… mis. create customer Ali phone 03001234567 city Lahore",
      intro: "Saya bekerja di modul ini dengan data CMS asli Anda di browser ini. Perhitungan dijawab seketika. Membuat, mengubah, menghapus, mengirim, atau membelanjakan meminta persetujuan Anda dulu.",
      preview: "Periksa lalu setujui:", done: "Selesai.", cancelled: "Dibatalkan — tidak ada yang berubah.", help: "Coba salah satu ini:" },
    zh: { ask: "询问 AI", run: "运行", approve: "批准", cancel: "取消", ph: "输入命令…例如 create customer Ali phone 03001234567 city Lahore",
      intro: "我在这个模块里使用本浏览器中的真实 CMS 数据工作。计算立即回答。创建、修改、删除、发送或花费都会先征求您的批准。",
      preview: "请检查后批准：", done: "完成。", cancelled: "已取消——没有任何更改。", help: "试试这些：" },
    ru: { ask: "Спросить ИИ", run: "Выполнить", approve: "Одобрить", cancel: "Отмена", ph: "Введите команду… напр. create customer Ali phone 03001234567 city Lahore",
      intro: "Я работаю в этом модуле с вашими реальными данными CMS в этом браузере. Расчёты отвечают сразу. Создание, изменение, удаление, отправка или трата сначала просят ваше одобрение.",
      preview: "Проверьте и одобрите:", done: "Готово.", cancelled: "Отменено — ничего не изменилось.", help: "Попробуйте одно из этих:" },
    de: { ask: "KI fragen", run: "Ausführen", approve: "Genehmigen", cancel: "Abbrechen", ph: "Befehl eingeben… z. B. create customer Ali phone 03001234567 city Lahore",
      intro: "Ich arbeite in diesem Modul mit Ihren echten CMS-Daten in diesem Browser. Berechnungen antworten sofort. Erstellen, Ändern, Löschen, Senden oder Ausgeben fragt zuerst Ihre Genehmigung.",
      preview: "Bitte prüfen und genehmigen:", done: "Fertig.", cancelled: "Abgebrochen — nichts wurde geändert.", help: "Versuchen Sie eines davon:" },
    ja: { ask: "AIに聞く", run: "実行", approve: "承認", cancel: "キャンセル", ph: "コマンドを入力…例 create customer Ali phone 03001234567 city Lahore",
      intro: "このモジュールで、このブラウザ内の実際のCMSデータを使って作業します。計算はすぐ答えます。作成・変更・削除・送信・支出は先に承認を求めます。",
      preview: "確認して承認してください：", done: "完了しました。", cancelled: "キャンセルしました — 何も変わっていません。", help: "こちらをお試しください：" }
  };
  function lang() { var l = "en"; try { l = localStorage.getItem("lang") || "en"; } catch (e) {} return L[l] ? l : "en"; }
  function t(k) { return L[lang()][k] || L.en[k]; }

  var MODULES = {
    "customers.html": ["Customer 360", ["create customer Ali Raza phone 03001234567 city Lahore tag VIP", "ltv", "find customer Ahmed", "overdue tasks"]],
    "contacts.html": ["Customer 360", ["create customer Ali Raza phone 03001234567 city Lahore", "ltv", "find customer Ahmed"]],
    "deals.html": ["Pipeline", ["forecast", "create deal Annual package value 45000 for Ahmed", "move deal Annual package to Won", "pipeline summary"]],
    "segments.html": ["Segments", ["create segment VIP Lahore tag VIP", "calc segment VIP customers rate 5", "ltv"]],
    "forms.html": ["Lead Forms", ["create form Contact us fields Name, Phone, Message", "form submissions", "create customer Ali phone 03001234567"]],
    "automation.html": ["Automation", ["create rule New lead follow-up trigger new_lead action create_task", "list rules", "overdue tasks"]],
    "tasks.html": ["Tasks", ["create task Call Ahmed about quote tomorrow", "overdue tasks", "complete task Call Ahmed"]],
    "tickets.html": ["Tickets", ["create ticket Login help for Fatima priority High", "open tickets"]],
    "reports.html": ["Reports", ["forecast", "ltv", "pipeline summary", "download forecast csv"]],
    "dashboard.html": ["Dashboard", ["forecast", "ltv", "overdue tasks", "open tickets"]],
    "timeline.html": ["Timeline", ["find customer Ahmed", "create task Call Ahmed tomorrow"]],
    "inbox.html": ["Inbox", ["find customer Ahmed", "create ticket Reply needed for Ahmed", "send message to Ahmed"]],
    "templates.html": ["Templates", ["create template Welcome message Hi {name}, thanks for reaching out", "send message to Ahmed"]],
    "approvals.html": ["Approvals", ["calc segment VIP customers rate 5", "send message to Ahmed"]],
    "assistant.html": ["AI Assistant", ["create customer Ali phone 03001234567 city Lahore", "forecast", "ltv"]],
    "command.html": ["Command Center", ["create task Call Ahmed tomorrow", "forecast", "calc segment VIP customers rate 5"]]
  };
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var mod = MODULES[page] || ["CMS", ["create customer Ali Raza phone 03001234567 city Lahore", "create task Call Ahmed tomorrow", "forecast", "ltv"]];

  function uid() { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function today(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function load() {
    var db = null;
    try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!db || !Array.isArray(db.customers)) db = { customers: [], deals: [], tasks: [], tickets: [], timeline: [], templates: [], forms: [], segments: [], rules: [], approvals: [], submissions: [], runs: [] };
    ["deals", "tasks", "tickets", "timeline", "templates", "forms", "segments", "rules", "approvals", "submissions", "runs"].forEach(function (k) { if (!Array.isArray(db[k])) db[k] = []; });
    return db;
  }
  function save(db) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { return false; }
    if (window.CMS4 && CMS4.refresh) { try { CMS4.refresh(); } catch (e) {} }
    return true;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function money(n) { return "Rs " + Math.round(Number(n || 0)).toLocaleString(); }
  function log(db, cid, kind, text) { db.timeline.unshift({ id: uid(), customerId: cid || "", kind: kind, text: text, at: today(0) }); }
  function findCustomer(db, name) {
    if (!name) return null;
    var q = name.trim().toLowerCase().replace(/^sample\s*[—-]\s*/, "");
    return db.customers.find(function (c) { return c.name.toLowerCase().replace(/^sample\s*[—-]\s*/, "") === q; })
        || db.customers.find(function (c) { return c.name.toLowerCase().indexOf(q) > -1; }) || null;
  }
  function matchSegment(s, c) {
    if (s.field === "tag") return (c.tag || "").toLowerCase().indexOf(String(s.value).toLowerCase()) > -1;
    if (s.field === "city") return (c.city || "").toLowerCase() === String(s.value).toLowerCase();
    if (s.field === "source") return c.source === s.value;
    if (s.field === "score") return Number(c.score || 0) >= Number(s.value || 0);
    if (s.field === "optin") return !!c.optin;
    return false;
  }
  function forecast(db) {
    var open = db.deals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
    var byStage = STAGES.filter(function (s) { return s !== "Won" && s !== "Lost"; }).map(function (s) {
      var rows = open.filter(function (d) { return d.stage === s; });
      var value = rows.reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
      return { stage: s, count: rows.length, value: value, prob: PROB[s], weighted: Math.round(value * PROB[s] / 100) };
    });
    var month = today(0).slice(0, 7);
    return { byStage: byStage,
      total: byStage.reduce(function (a, r) { return a + r.weighted; }, 0),
      openValue: open.reduce(function (a, d) { return a + Number(d.value || 0); }, 0),
      openCount: open.length,
      closing: Math.round(open.filter(function (d) { return String(d.close || "").slice(0, 7) === month; })
        .reduce(function (a, d) { return a + Number(d.value || 0) * (PROB[d.stage] || 0) / 100; }, 0)),
      won: db.deals.filter(function (d) { return d.stage === "Won"; }).reduce(function (a, d) { return a + Number(d.value || 0); }, 0) };
  }
  function ltv(db, cust) {
    function one(c) {
      var won = db.deals.filter(function (d) { return d.customerId === c.id && d.stage === "Won"; })
        .reduce(function (a, d) { return a + Number(d.value || 0); }, 0);
      return { c: c, value: Number(c.value || 0), won: won, total: Number(c.value || 0) + won };
    }
    if (cust) return one(cust);
    var rows = db.customers.map(one).sort(function (a, b) { return b.total - a.total; });
    var total = rows.reduce(function (a, r) { return a + r.total; }, 0);
    return { rows: rows, total: total, avg: rows.length ? Math.round(total / rows.length) : 0, count: rows.length };
  }

  function parse(raw) {
    var s = String(raw || "").trim();
    var low = s.toLowerCase();
    var db = load();
    function numAfter(word) { var m = low.match(new RegExp(word + "\\s*(?:rs\\.?|pkr|\\$)?\\s*([0-9][0-9,]*)")); return m ? Number(m[1].replace(/,/g, "")) : null; }
    function after(re) { var m = s.match(re); return m ? m[1].trim() : ""; }

    if (!s || /^(help|what can you do|commands?)\b/.test(low)) {
      return { answer: t("help") + "\n• " + mod[1].join("\n• ")
        + "\n• create customer / task / deal / ticket / segment / form / rule / template …"
        + "\n• forecast · ltv · pipeline summary · overdue tasks · open tickets"
        + "\n• calc segment <name> rate <amount> · move deal <title> to <stage> · delete task <title>" };
    }
    if (/\bforecast\b/.test(low) && !/^(create|add|move|delete)\b/.test(low)) {
      var f = forecast(db);
      var lines = f.byStage.filter(function (r) { return r.count; }).map(function (r) {
        return "• " + r.stage + ": " + r.count + " deal(s) × " + money(r.value) + " × " + r.prob + "% = " + money(r.weighted);
      });
      return { answer: "Weighted forecast (open deals only, Won/Lost excluded):\n"
        + (lines.length ? lines.join("\n") : "• No open deals yet — create a deal first.")
        + "\nTotal forecast: " + money(f.total) + " from " + f.openCount + " open deal(s) worth " + money(f.openValue)
        + "\nClosing this month (weighted): " + money(f.closing) + "\nAlready won: " + money(f.won) };
    }
    if (/\b(ltv|lifetime value)\b/.test(low) && !/^(create|add)\b/.test(low)) {
      var who = after(/(?:ltv|lifetime value)(?:\s+of|\s+for)?\s+(.+)$/i);
      if (who && !/^(total|all|summary)$/i.test(who)) {
        var c1 = findCustomer(db, who);
        if (!c1) return { answer: "No customer matching “" + who + "”. Try: find customer " + who };
        var o = ltv(db, c1);
        return { answer: c1.name + " — lifetime value " + money(o.total)
          + " = recorded value " + money(o.value) + " + won deals " + money(o.won)
          + ".\nScore " + (c1.score || 0) + "/100 · " + (c1.city || "—") + " · opt-in " + (c1.optin ? "Yes" : "No") + "." };
      }
      var L1 = ltv(db);
      return { answer: "Customer lifetime value: total " + money(L1.total) + " across " + L1.count
        + " customer(s), average " + money(L1.avg) + " each.\nTop customers:\n"
        + L1.rows.slice(0, 5).map(function (r, i) { return (i + 1) + ". " + r.c.name + " — " + money(r.total); }).join("\n") };
    }
    if (/pipeline summary|pipeline health/.test(low)) {
      var f2 = forecast(db);
      return { answer: "Pipeline: " + f2.openCount + " open deal(s) worth " + money(f2.openValue)
        + ", weighted forecast " + money(f2.total) + ", closing this month " + money(f2.closing)
        + ", already won " + money(f2.won) + ".\n"
        + f2.byStage.map(function (r) { return "• " + r.stage + ": " + r.count + " (" + money(r.value) + ")"; }).join("\n") };
    }
    if (/overdue tasks|tasks due|due tasks/.test(low)) {
      var due = db.tasks.filter(function (x) { return !x.done && x.due && x.due <= today(0); });
      return { answer: due.length ? due.length + " task(s) due today or overdue:\n"
        + due.map(function (x) { return "• " + x.title + " — due " + x.due + (x.priority ? " (" + x.priority + ")" : ""); }).join("\n")
        : "No tasks due today or overdue. " + db.tasks.filter(function (x) { return !x.done; }).length + " open task(s) in total." };
    }
    if (/open tickets|ticket summary/.test(low)) {
      var ot = db.tickets.filter(function (x) { return x.status !== "Resolved"; });
      return { answer: ot.length ? ot.length + " open ticket(s):\n"
        + ot.map(function (x) { return "• " + x.subject + " — " + (x.status || "Open") + (x.priority ? " (" + x.priority + ")" : ""); }).join("\n")
        : "No open tickets." };
    }
    if (/form submissions|submissions/.test(low) && !/^(create|add)\b/.test(low)) {
      return { answer: db.forms.length + " form(s), " + db.submissions.length + " submission(s) saved in this browser."
        + "\nPublic form link for the whole internet: Coming Soon — connection phase." };
    }
    if (/list rules|automation rules/.test(low)) {
      return { answer: db.rules.length ? db.rules.map(function (r) {
          return "• " + r.name + " — " + r.trigger + " → " + r.action + (r.active ? " (on)" : " (paused)"); }).join("\n")
          + "\nRules create tasks/drafts for approval only. Server 24/7 runner: Coming Soon."
        : "No automation rules yet. Try: create rule New lead follow-up trigger new_lead action create_task" };
    }
    var calcM = s.match(/calc(?:ulate)?\s+segment\s+(.+?)(?:\s+rate\s+([0-9][0-9,]*))?$/i);
    if (calcM) {
      var seg = db.segments.find(function (x) { return x.name.toLowerCase() === calcM[1].trim().toLowerCase(); })
        || db.segments.find(function (x) { return x.name.toLowerCase().indexOf(calcM[1].trim().toLowerCase()) > -1; });
      if (!seg) return { answer: "No segment named “" + calcM[1].trim() + "”. Create it first: create segment " + calcM[1].trim() + " tag VIP" };
      var matched = db.customers.filter(function (c) { return matchSegment(seg, c); });
      var opted = matched.filter(function (c) { return c.optin; });
      var rate = calcM[2] ? Number(calcM[2].replace(/,/g, "")) : null;
      return { answer: "Segment “" + seg.name + "” (" + seg.field + " = " + seg.value + "): "
        + matched.length + " customer(s) match, " + opted.length + " opted in (only opted-in customers can be messaged)."
        + (rate ? "\nCalculation: " + opted.length + " opted-in × " + money(rate) + " = " + money(opted.length * rate)
            + ".\nPrepaid wallet balance is checked before any real send, and sending needs your approval. Live sending: Coming Soon."
          : "\nAdd a rate to calculate cost: calc segment " + seg.name + " rate 5") };
    }
    var findM = s.match(/^(?:find|show|open)\s+customer\s+(.+)$/i);
    if (findM) {
      var fc = findCustomer(db, findM[1]);
      if (!fc) return { answer: "No customer matching “" + findM[1] + "” in this workspace." };
      var fo = ltv(db, fc);
      var fdeals = db.deals.filter(function (d) { return d.customerId === fc.id; });
      var ftasks = db.tasks.filter(function (x) { return x.customerId === fc.id && !x.done; });
      var ftix = db.tickets.filter(function (x) { return x.customerId === fc.id && x.status !== "Resolved"; });
      return { answer: "Customer 360 — " + fc.name + "\n• Phone: " + (fc.phone || "—") + " · City: " + (fc.city || "—")
        + " · Tag: " + (fc.tag || "—") + "\n• Score: " + (fc.score || 0) + "/100 · Opt-in: " + (fc.optin ? "Yes" : "No")
        + " · Source: " + (fc.source || "—") + "\n• Lifetime value: " + money(fo.total)
        + "\n• Deals: " + fdeals.length + (fdeals.length ? " (" + fdeals.map(function (d) { return d.title + " — " + d.stage; }).join("; ") + ")" : "")
        + "\n• Open tasks: " + ftasks.length + " · Open tickets: " + ftix.length };
    }
    if (/download (forecast|customers|tasks|tickets) csv/.test(low)) {
      var kind = low.match(/download (\w+) csv/)[1];
      return { preview: "Download " + kind + " as CSV from this browser's CMS data?", run: function () {
        var rows;
        if (kind === "forecast") { var ff = forecast(load());
          rows = [["Stage", "Deals", "Value", "Probability %", "Weighted"]].concat(ff.byStage.map(function (r) { return [r.stage, r.count, r.value, r.prob, r.weighted]; }));
        } else if (kind === "customers") rows = [["Name", "Phone", "City", "Tag", "Opt-in", "Value"]].concat(load().customers.map(function (c) { return [c.name, c.phone, c.city, c.tag, c.optin ? "Yes" : "No", c.value || 0]; }));
        else if (kind === "tasks") rows = [["Title", "Due", "Priority", "Done"]].concat(load().tasks.map(function (x) { return [x.title, x.due || "", x.priority || "", x.done ? "Yes" : "No"]; }));
        else rows = [["Subject", "Status", "Priority", "Due"]].concat(load().tickets.map(function (x) { return [x.subject, x.status || "", x.priority || "", x.due || ""]; }));
        var csv = rows.map(function (r) { return r.map(function (v) { var x = String(v == null ? "" : v); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
        var a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
        a.download = "cms-" + kind + ".csv"; document.body.appendChild(a); a.click(); a.remove();
        return "Downloaded cms-" + kind + ".csv (" + (rows.length - 1) + " row(s)).";
      } };
    }
    if (/^(send|message|whatsapp|email|sms)\b/.test(low) || /\bsend (a )?message\b/.test(low)) {
      var toName = after(/\bto\s+([A-Za-z][A-Za-z .'-]*?)(?:\s+saying|\s+message|:|$)/i) || after(/message\s+([A-Za-z][A-Za-z .'-]*)$/i);
      var target = toName ? findCustomer(db, toName) : null;
      return { preview: "Live sending is Coming Soon (channel connection phase) — nothing will be sent now. "
          + "Save an approval draft" + (target ? " for " + target.name + (target.optin ? " (opted in)" : " (NOT opted in — cannot be messaged until they give permission)") : "")
          + " so it is ready for calculation + your approval when sending opens?",
        run: function () {
          var d = load();
          d.approvals.unshift({ id: uid(), kind: "message_draft", customerId: target ? target.id : "",
            text: s, status: "Pending approval", at: today(0) });
          if (target) log(d, target.id, "note", "Message draft saved for approval (live sending Coming Soon).");
          return save(d) ? "Draft saved in Approvals. No message was sent. Live sending: Coming Soon — calculation + your approval come before any send or spend."
                         : "Browser storage is full — export a backup, then try again.";
        } };
    }
    var m;
    if ((m = s.match(/^(?:create|add)\s+customer\s+(.+)$/i))) {
      var rest = m[1];
      var phone = (rest.match(/(?:phone|mobile|whatsapp)\s*([+0-9][0-9 ()-]{6,})/i) || [])[1] || "";
      var city = after(/\bcity\s+([A-Za-z][A-Za-z ]*?)(?:\s+tag\b|\s+value\b|\s+phone\b|$)/i);
      var tag = after(/\btag\s+([A-Za-z0-9 _-]+?)(?:\s+city\b|\s+value\b|\s+phone\b|$)/i);
      var value = numAfter("value") || 0;
      var name = rest.replace(/\b(phone|mobile|whatsapp|city|tag|value)\b.*$/i, "").trim().replace(/[,;]+$/, "");
      if (!name) return { answer: "Write the customer name: create customer Ali Raza phone 03001234567 city Lahore" };
      var dup = phone && db.customers.some(function (c) { return String(c.phone).replace(/\D/g, "").slice(-10) === phone.replace(/\D/g, "").slice(-10) && phone.replace(/\D/g, "").length >= 7; });
      return { preview: "Create customer “" + name + "”" + (phone ? ", phone " + phone.trim() : "") + (city ? ", city " + city : "")
          + (tag ? ", tag " + tag : "") + (value ? ", value " + money(value) : "")
          + ", source: consented, opt-in: No (mark opt-in only when the customer gives permission)."
          + (dup ? "\nWarning: this phone already exists in your customers." : ""),
        run: function () {
          var d = load();
          var c = { id: uid(), name: name, phone: phone.trim(), city: city, tag: tag, email: "",
            source: "consented", optin: false, score: 50, value: value };
          d.customers.unshift(c); log(d, c.id, "note", "Customer added by Ask AI.");
          return save(d) ? "Customer created: " + name + ". Open Customer 360 to add notes, deals and follow-ups."
                         : "Browser storage is full — export a backup, then try again.";
        } };
    }
    if ((m = s.match(/^(?:create|add)\s+task\s+(.+)$/i))) {
      var trest = m[1];
      var due = /tomorrow/i.test(trest) ? today(1) : (trest.match(/\b(20\d\d-\d\d-\d\d)\b/) || [])[1] || today(0);
      var forName = after(/\bfor\s+([A-Za-z][A-Za-z .'-]*?)(?:\s+tomorrow|\s+due\b|\s+on\s+20\d\d|$)/i);
      var tcust = forName ? findCustomer(db, forName) : null;
      var title = trest.replace(/\bfor\s+[A-Za-z][A-Za-z .'-]*?(?=\s+tomorrow|\s+due\b|\s+on\s+20\d\d|$)/i, "")
        .replace(/\btomorrow\b/i, "").replace(/\bdue\s+20\d\d-\d\d-\d\d/i, "").trim();
      if (!title) return { answer: "Write the task: create task Call Ahmed about quote tomorrow" };
      return { preview: "Create task “" + title + "”, due " + due + (tcust ? ", for " + tcust.name : "") + "?",
        run: function () {
          var d = load();
          d.tasks.unshift({ id: uid(), title: title, customerId: tcust ? tcust.id : "", due: due, done: false, priority: "Medium" });
          if (tcust) log(d, tcust.id, "task", "Task created by Ask AI: " + title);
          return save(d) ? "Task created: " + title + " (due " + due + ")." : "Browser storage is full — export a backup, then try again.";
        } };
    }
    if ((m = s.match(/^(?:complete|done|finish)\s+task\s+(.+)$/i))) {
      var task = db.tasks.find(function (x) { return !x.done && x.title.toLowerCase().indexOf(m[1].trim().toLowerCase()) > -1; });
      if (!task) return { answer: "No open task matching “" + m[1].trim() + "”." };
      return { preview: "Mark task “" + task.title + "” as done?",
        run: function () { var d = load(); var x = d.tasks.find(function (y) { return y.id === task.id; });
          if (x) x.done = true; return save(d) ? "Task completed: " + task.title : "Browser storage is full."; } };
    }
    if ((m = s.match(/^(?:create|add)\s+deal\s+(.+)$/i))) {
      var drest = m[1];
      var dvalue = numAfter("value") || numAfter("worth") || 0;
      var dfor = after(/\bfor\s+([A-Za-z][A-Za-z .'-]*?)(?:\s+value\b|\s+stage\b|$)/i);
      var dcust = dfor ? findCustomer(db, dfor) : db.customers[0];
      var dstage = STAGES.find(function (st) { return new RegExp("\\bstage\\s+" + st + "\\b", "i").test(drest); }) || "New";
      var dtitle = drest.replace(/\b(value|worth|for|stage)\b.*$/i, "").trim();
      if (!dtitle) return { answer: "Write the deal: create deal Annual package value 45000 for Ahmed" };
      if (!dcust) return { answer: "Add a customer first, then create the deal." };
      return { preview: "Create deal “" + dtitle + "”, " + money(dvalue) + ", stage " + dstage + ", for " + dcust.name + "?",
        run: function () {
          var d = load();
          var deal = { id: uid(), title: dtitle, customerId: dcust.id, value: dvalue, stage: dstage, close: today(14) };
          d.deals.unshift(deal); log(d, dcust.id, "deal", "Deal created by Ask AI: " + dtitle + " (" + dstage + ").");
          return save(d) ? "Deal created in Pipeline: " + dtitle + " — " + money(dvalue) + " (" + dstage + ")." : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^move\s+deal\s+(.+?)\s+to\s+(\w+)$/i))) {
      var mvStage = STAGES.find(function (st) { return st.toLowerCase() === m[2].toLowerCase(); });
      var mvDeal = db.deals.find(function (d) { return d.title.toLowerCase().indexOf(m[1].trim().toLowerCase()) > -1; });
      if (!mvStage) return { answer: "Stages are: " + STAGES.join(", ") + "." };
      if (!mvDeal) return { answer: "No deal matching “" + m[1].trim() + "”." };
      return { preview: "Move deal “" + mvDeal.title + "” from " + mvDeal.stage + " to " + mvStage + "?",
        run: function () { var d = load(); var x = d.deals.find(function (y) { return y.id === mvDeal.id; });
          if (x) { x.stage = mvStage; log(d, x.customerId, "deal", "Deal moved to " + mvStage + " by Ask AI: " + x.title); }
          return save(d) ? "Deal moved: " + mvDeal.title + " → " + mvStage + ". Forecast is now " + money(forecast(d).total) + "." : "Browser storage is full."; } };
    }
    if ((m = s.match(/^(?:create|add)\s+ticket\s+(.+)$/i))) {
      var krest = m[1];
      var kfor = after(/\bfor\s+([A-Za-z][A-Za-z .'-]*?)(?:\s+priority\b|$)/i);
      var kcust = kfor ? findCustomer(db, kfor) : null;
      var kprio = (krest.match(/\bpriority\s+(low|medium|high|urgent)\b/i) || [])[1] || "Medium";
      kprio = kprio.charAt(0).toUpperCase() + kprio.slice(1).toLowerCase();
      var ksubj = krest.replace(/\b(for|priority)\b.*$/i, "").trim();
      if (!ksubj) return { answer: "Write the ticket: create ticket Login help for Fatima priority High" };
      return { preview: "Create ticket “" + ksubj + "”, priority " + kprio + (kcust ? ", for " + kcust.name : "") + "?",
        run: function () {
          var d = load();
          d.tickets.unshift({ id: uid(), subject: ksubj, customerId: kcust ? kcust.id : "", priority: kprio, status: "Open", due: today(1) });
          if (kcust) log(d, kcust.id, "ticket", "Ticket created by Ask AI: " + ksubj);
          return save(d) ? "Ticket created: " + ksubj + " (" + kprio + ", Open)." : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^(?:create|add)\s+segment\s+(.+)$/i))) {
      var srest = m[1];
      var field = "tag", sval = "";
      var fm = srest.match(/\b(tag|city|source|score|optin)\s+([A-Za-z0-9 _-]+)$/i);
      if (fm) { field = fm[1].toLowerCase(); sval = fm[2].trim(); }
      var sname = (fm ? srest.slice(0, fm.index) : srest).trim();
      if (!sname || (field !== "optin" && !sval)) return { answer: "Write the segment: create segment VIP Lahore tag VIP  (field can be tag, city, source, score or optin)" };
      var count = db.customers.filter(function (c) { return matchSegment({ field: field, value: sval }, c); }).length;
      var optedCount = db.customers.filter(function (c) { return matchSegment({ field: field, value: sval }, c) && c.optin; }).length;
      return { preview: "Create segment “" + sname + "” (" + field + " = " + sval + ")? It matches " + count
          + " customer(s), " + optedCount + " opted in.",
        run: function () {
          var d = load();
          d.segments.unshift({ id: uid(), name: sname, field: field, value: sval });
          return save(d) ? "Segment created: " + sname + " — " + count + " match, " + optedCount
            + " opted in. Calculate cost any time: calc segment " + sname + " rate 5" : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^(?:create|add)\s+form\s+(.+)$/i))) {
      var frest = m[1];
      var fieldsRaw = after(/\bfields?\s+(.+)$/i);
      var fname = frest.replace(/\bfields?\b.*$/i, "").trim();
      var fields = (fieldsRaw ? fieldsRaw.split(/\s*,\s*/) : ["Name", "Phone", "Message"]).filter(Boolean)
        .map(function (x) { return { label: x, type: /phone/i.test(x) ? "tel" : /email/i.test(x) ? "email" : /message/i.test(x) ? "textarea" : "text" }; });
      if (!fname) return { answer: "Write the form: create form Contact us fields Name, Phone, Message" };
      return { preview: "Create lead form “" + fname + "” with fields: " + fields.map(function (x) { return x.label; }).join(", ")
          + "? A form reply is opt-in only for what the customer asked. Public internet link: Coming Soon.",
        run: function () {
          var d = load();
          d.forms.unshift({ id: uid(), name: fname, fields: fields });
          return save(d) ? "Form created: " + fname + ". Open Lead Forms to copy its browser link and see submissions." : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^(?:create|add)\s+(?:rule|automation)\s+(.+)$/i))) {
      var rrest = m[1];
      var trigger = after(/\btrigger\s+(\w+)/i) || "new_lead";
      var action = after(/\baction\s+(\w+)/i) || "create_task";
      var rname = rrest.replace(/\b(trigger|action)\b.*$/i, "").trim();
      if (!rname) return { answer: "Write the rule: create rule New lead follow-up trigger new_lead action create_task" };
      return { preview: "Create automation rule “" + rname + "” (" + trigger + " → " + action
          + ")? Rules create tasks/drafts for approval only — nothing sends automatically. Server 24/7 runner: Coming Soon.",
        run: function () {
          var d = load();
          d.rules.unshift({ id: uid(), name: rname, trigger: trigger, action: action, delay: 0, active: true });
          return save(d) ? "Rule created and on: " + rname + "." : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^(?:create|add)\s+template\s+(.+)$/i))) {
      var body = after(/\bmessage\s+(.+)$/i) || "Hi {name}, thanks for reaching out to {business}. How can we help you today?";
      var tname = m[1].replace(/\bmessage\b.*$/i, "").trim();
      if (!tname) return { answer: "Write the template: create template Welcome message Hi {name}, thanks for reaching out" };
      return { preview: "Save template “" + tname + "”: “" + body + "”? (Saving a template never sends it.)",
        run: function () {
          var d = load();
          d.templates.unshift({ id: uid(), name: tname, body: body });
          return save(d) ? "Template saved: " + tname + "." : "Browser storage is full.";
        } };
    }
    if ((m = s.match(/^delete\s+(customer|task|deal|ticket|segment|form|rule|template)\s+(.+)$/i))) {
      var kind2 = m[1].toLowerCase(), q = m[2].trim().toLowerCase();
      var coll = { customer: "customers", task: "tasks", deal: "deals", ticket: "tickets", segment: "segments", form: "forms", rule: "rules", template: "templates" }[kind2];
      var label = function (x) { return x.name || x.title || x.subject || ""; };
      var hit = db[coll].find(function (x) { return label(x).toLowerCase().indexOf(q) > -1; });
      if (!hit) return { answer: "No " + kind2 + " matching “" + m[2].trim() + "”." };
      return { preview: "Delete " + kind2 + " “" + label(hit) + "”? This cannot be undone."
          + (kind2 === "customer" ? " Their deals, tasks, tickets and timeline go too." : ""),
        run: function () {
          var d = load();
          if (kind2 === "customer") ["deals", "tasks", "tickets", "timeline"].forEach(function (k) {
            d[k] = d[k].filter(function (x) { return x.customerId !== hit.id; }); });
          d[coll] = d[coll].filter(function (x) { return x.id !== hit.id; });
          return save(d) ? "Deleted " + kind2 + ": " + label(hit) + "." : "Browser storage is full.";
        } };
    }
    if (/\b(pay|payment|refund|charge|buy|subscribe)\b/.test(low)) {
      return { answer: "Real payment is Coming Soon — payment processor connection phase. Prices: Base $72/month, Advance $149/month, Pro $199/month (owner-set, adjustable). Nothing was charged. You always see the full calculation and approve before any payment." };
    }
    return { answer: "I could not run that yet. " + t("help") + "\n• " + mod[1].join("\n• ")
      + "\nCalculations: forecast · ltv · calc segment <name> rate <amount>. Type “help” for all commands." };
  }

  var pending = null;
  function build() {
    if (document.getElementById("cms31AskBtn")) return;
    var btn = document.createElement("button");
    btn.id = "cms31AskBtn"; btn.type = "button";
    btn.textContent = t("ask");
    btn.setAttribute("aria-label", t("ask"));
    btn.style.cssText = "position:fixed;right:14px;bottom:150px;z-index:99998;background:var(--cms-primary,#0a7d4f);color:#fff;border:0;border-radius:999px;padding:11px 16px;font:700 14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer";
    var panel = document.createElement("div");
    panel.id = "cms31AskPanel";
    panel.style.cssText = "display:none;position:fixed;right:14px;bottom:202px;z-index:99999;width:min(380px,94vw);max-height:calc(100vh - 230px);overflow:auto;background:var(--cms-card,#fff);color:var(--cms-text,#14201a);border:1px solid var(--cms-border,#d8e2dc);border-radius:16px;box-shadow:0 16px 44px rgba(0,0,0,.28);padding:14px;font:14px system-ui";
    panel.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
      + '<b>' + esc(t("ask")) + " — " + esc(mod[0]) + '</b>'
      + '<button type="button" id="cms31Close" aria-label="Close" style="border:0;background:none;font-size:18px;cursor:pointer;color:inherit">×</button></div>'
      + '<p style="margin:8px 0;line-height:1.55;color:var(--cms-muted,#5a6b62)">' + esc(t("intro")) + "</p>"
      + '<div id="cms31Chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0"></div>'
      + '<div style="display:flex;gap:6px"><input id="cms31Input" type="text" placeholder="' + esc(t("ph"))
      + '" style="flex:1;min-width:0;padding:11px;border:1px solid var(--cms-border,#d8e2dc);border-radius:10px;background:var(--cms-card,#fff);color:inherit">'
      + '<button type="button" id="cms31Run" style="padding:11px 16px;border:0;border-radius:10px;background:var(--cms-primary,#0a7d4f);color:#fff;font-weight:700;cursor:pointer">' + esc(t("run")) + "</button></div>"
      + '<div id="cms31Out" style="margin-top:10px;line-height:1.6;white-space:pre-wrap"></div>'
      + '<div id="cms31Gate" style="display:none;margin-top:10px;gap:6px">'
      + '<button type="button" id="cms31Approve" style="padding:11px 16px;border:0;border-radius:10px;background:var(--cms-primary,#0a7d4f);color:#fff;font-weight:700;cursor:pointer">' + esc(t("approve")) + "</button>"
      + '<button type="button" id="cms31Cancel" style="padding:11px 16px;border:1px solid var(--cms-border,#d8e2dc);border-radius:10px;background:none;color:inherit;cursor:pointer">' + esc(t("cancel")) + "</button></div>";
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    var chips = panel.querySelector("#cms31Chips");
    mod[1].forEach(function (ex) {
      var c = document.createElement("button");
      c.type = "button"; c.textContent = ex;
      c.style.cssText = "border:1px solid var(--cms-border,#d8e2dc);background:none;color:inherit;border-radius:999px;padding:6px 10px;font:12px system-ui;cursor:pointer;text-align:left";
      c.onclick = function () { panel.querySelector("#cms31Input").value = ex; run(); };
      chips.appendChild(c);
    });
    function show(text) { panel.querySelector("#cms31Out").textContent = text; }
    function gate(on) { panel.querySelector("#cms31Gate").style.display = on ? "flex" : "none"; }
    function run() {
      var raw = panel.querySelector("#cms31Input").value;
      var r;
      try { r = parse(raw); } catch (e) { show("Something went wrong reading that command — nothing changed. Type “help”."); gate(false); pending = null; return; }
      if (r.preview) { pending = r; show(t("preview") + "\n" + r.preview); gate(true); }
      else { pending = null; gate(false); show(r.answer); }
    }
    btn.onclick = function () {
      var open = panel.style.display !== "none";
      panel.style.display = open ? "none" : "block";
      if (!open) panel.querySelector("#cms31Input").focus();
    };
    panel.querySelector("#cms31Close").onclick = function () { panel.style.display = "none"; };
    panel.querySelector("#cms31Run").onclick = run;
    panel.querySelector("#cms31Input").addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });
    panel.querySelector("#cms31Approve").onclick = function () {
      if (!pending) return;
      var fn = pending.run; pending = null; gate(false);
      try { show(fn()); } catch (e) { show("That could not be completed — nothing was charged or sent. Please try again."); }
    };
    panel.querySelector("#cms31Cancel").onclick = function () { pending = null; gate(false); show(t("cancelled")); };
    window.CMS29Ask = { run: function (cmd) { panel.style.display = "block"; panel.querySelector("#cms31Input").value = cmd; run(); },
      approve: function () { panel.querySelector("#cms31Approve").click(); },
      out: function () { return panel.querySelector("#cms31Out").textContent; }, parse: parse, version: VERSION };
  }

  function footerVersion() {
    var footers = document.querySelectorAll("footer");
    if (footers.length) {
      footers.forEach(function (f) {
        if (f.textContent.indexOf(VERSION) > -1) return;
        var span = document.createElement("div");
        span.textContent = VERSION;
        span.style.cssText = "font-size:12px;opacity:.85;margin-top:4px";
        f.appendChild(span);
      });
    } else if (!document.getElementById("cms31Version")) {
      var bar = document.createElement("div");
      bar.id = "cms31Version";
      bar.textContent = "CMS by Branleash — " + VERSION;
      bar.style.cssText = "text-align:center;padding:14px;font:12px system-ui;color:var(--cms-muted,#5a6b62)";
      document.body.appendChild(bar);
    }
  }
  function init() { build(); footerVersion(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* v32 Urdu fragment fix: split/dynamic nodes translated, interface pure Urdu */
(function(){function ur(){try{return (localStorage.getItem("lang")||document.documentElement.lang)==="ur"}catch(e){return document.documentElement.lang==="ur"}}
var M={"Coming Soon: live WhatsApp, Email and SMS sending, payments, public form links, server automation and cloud sync. Opt-in only — full calculation and your approval before any send or spend.":"جلد آ رہا ہے: لائیو واٹس ایپ، ای میل اور ایس ایم ایس بھیجنا، ادائیگیاں، عوامی فارم لنکس، سرور آٹومیشن اور کلاؤڈ ہم آہنگی۔ صرف اجازت سے — بھیجنے یا خرچ سے پہلے مکمل حساب اور آپ کی منظوری۔",
"Reminders for overdue, today and the next 7 days, with snooze. No lead ever goes cold.":"مقررہ وقت سے گزرے، آج اور اگلے 7 دن کی یاد دہانیاں، مؤخر کرنے کے ساتھ۔ کوئی لیڈ کبھی ٹھنڈی نہیں ہوتی۔",
"Weighted forecast, closing this month, opt-in count and open tasks/tickets — know exactly where you stand.":"وزنی پیش گوئی، اس مہینے بند ہونے والی ڈیلز، اجازت کی تعداد اور کھلے کام/ٹکٹ — بالکل معلوم رہے کہ آپ کہاں کھڑے ہیں۔",
"One record per customer — phone, city, tag, source, consent, deals, tasks, tickets and timeline together.":"ہر گاہک کا ایک ریکارڈ — فون، شہر، ٹیگ، ذریعہ، رضامندی، ڈیلز، کام، ٹکٹ اور ٹائم لائن ایک ساتھ۔",
"Drag deals New to Won. Probability, weighted forecast and expected close date on every deal.":"ڈیلز کو نئی سے جیتی ہوئی تک گھسیٹیں۔ ہر ڈیل پر امکان، وزنی پیش گوئی اور متوقع بند ہونے کی تاریخ۔",
"Drag deals from New to Won. Value, close date and win/loss reason on every deal.":"ڈیلز کو نئی سے جیتی ہوئی تک گھسیٹیں۔ ہر ڈیل پر قیمت، بند ہونے کی تاریخ اور جیت/ہار کی وجہ۔",
"Support tickets with priority, reply-by date and missed-SLA warning.":"ترجیح، جواب کی تاریخ اور ایس ایل اے چھوٹنے کی تنبیہ کے ساتھ معاونت ٹکٹ۔",
"Build forms with an opt-in tick. Public form links: Coming Soon.":"اجازت کے نشان کے ساتھ فارم بنائیں۔ عوامی فارم لنکس: جلد آ رہا ہے۔",
"New-lead follow-up tasks in this browser. Message actions go to Approvals with calculation. Server 24/7 runner: Coming Soon.":"نئی لیڈ کے فالو اپ کام اسی براؤزر میں۔ پیغام کے کام حساب کے ساتھ منظوریوں میں جاتے ہیں۔ سرور چوبیس گھنٹے چلانے والا: جلد آ رہا ہے۔",
"Ready-made messages with name preview, and every conversation on the customer timeline. Live sending: Coming Soon.":"نام کے جائزے کے ساتھ تیار پیغامات، اور ہر گفتگو گاہک کی ٹائم لائن پر۔ لائیو بھیجنا: جلد آ رہا ہے۔",
"Prices above are the current defaults in USD, set by the owner and adjustable anytime — your dashboard and checkout always show the current price and the plain total before payment. Live sending, real payment and cloud/team sync: Coming Soon. Until cloud sync arrives, your data is saved in this browser, so keep a backup export.":"اوپر والی قیمتیں موجودہ ڈیفالٹ ہیں امریکی ڈالر میں، مالک کی مقرر کردہ اور کسی بھی وقت قابلِ تبدیلی — آپ کا ڈیش بورڈ اور چیک آؤٹ ہمیشہ موجودہ قیمت اور ادائیگی سے پہلے صاف کل دکھاتے ہیں۔ لائیو بھیجنا، اصل ادائیگی اور کلاؤڈ/ٹیم ہم آہنگی: جلد آ رہا ہے۔ جب تک کلاؤڈ ہم آہنگی نہیں آتی، آپ کا ڈیٹا اسی براؤزر میں محفوظ ہے، اس لیے بیک اپ برآمد رکھیں۔",
"Everything in Base":"بیس میں سب کچھ","Everything in Advance":"ایڈوانس میں سب کچھ",
"Customer import/export (Excel/CSV), duplicate check":"گاہک درآمد/برآمد کریں (ایکسل/سی ایس وی)، ڈپلیکیٹ جانچ",
"15 languages with RTL support":"دائیں سے بائیں سمت کے ساتھ 15 زبانیں",
"Tickets + SLA, timeline, reports + CSV":"ٹکٹ + ایس ایل اے، ٹائم لائن، رپورٹس + سی ایس وی",
"Step-by-Step User Guide":"قدم بہ قدم صارف رہنما","Open the User Guide":"صارف رہنما کھولیں",
"Connection paused — local workspace still works.":"کنکشن رکا ہوا ہے — مقامی ورک اسپیس اب بھی کام کرتا ہے۔","local workspace still works.":"مقامی ورک اسپیس اب بھی کام کرتا ہے۔","Connection":"کنکشن","Branleash Hub":"بران لیش مرکز","Retry":"دوبارہ کوشش کریں",
"Connection paused — local workspace in this browser still works; sign-in/cloud wait for internet.":"کنکشن رکا ہوا ہے — اس براؤزر میں مقامی ورک اسپیس اب بھی کام کرتا ہے؛ سائن ان/کلاؤڈ انٹرنیٹ کے منتظر ہیں۔",
"Reminders, approvals and the next best action":"یاد دہانیاں، منظوریاں اور اگلا بہترین قدم","Coming Soon":"جلد آ رہا ہے","Honest limit":"ایماندارانہ حد","Service status":"خدمت کی حالت","Terms":"شرائط","Support":"معاونت","Simple Pricing":"آسان قیمتیں","Most Popular":"سب سے مقبول","Choose Base":"بیس منتخب کریں","Choose Advance":"ایڈوانس منتخب کریں","Choose Pro":"پرو منتخب کریں","with yearly billing (20% saving by default)":"سالانہ ادائیگی کے ساتھ (بطورِ ڈیفالٹ 20٪ بچت)","/month":"/ماہ","All rights reserved.":"تمام حقوق محفوظ ہیں۔","User Guide":"صارف رہنما","Pricing":"قیمتیں","Sign In":"سائن ان"};
function fix(){if(!ur())return;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){var s=n.nodeValue;if(!s)continue;for(var k in M){if(s.indexOf(k)>-1)s=s.split(k).join(M[k]);}if(s!==n.nodeValue)n.nodeValue=s;}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();setTimeout(fix,600);setTimeout(fix,1800);
try{new MutationObserver(function(){clearTimeout(window.__cms31t);window.__cms31t=setTimeout(fix,120)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}})();

/* v32 mobile fixed-stack: Ask AI + Hub + Support stay physical right but
   compact on phones, and page gets bottom room so hero/CTA scroll clear. */
(function(){var st=document.createElement("style");st.id="cms32MobileStack";
st.textContent="@media(max-width:640px){body{padding-bottom:190px!important}"+
"#cms31AskBtn,#cms32AskBtn{right:8px!important;bottom:132px!important;padding:7px 10px!important;font-size:12px!important;max-width:104px!important}"+
"#bhBtn{right:8px!important;bottom:84px!important;padding:7px 10px!important;font-size:12px!important;max-width:118px!important}"+
".sb-btn{right:10px!important;bottom:16px!important;width:52px!important;height:52px!important}"+
"#cms32Retry{left:8px!important;right:72px!important;bottom:12px!important}}";
(document.head||document.documentElement).appendChild(st);})();

/* v32 language selector sync: ?lang= / saved lang must match selector value */
(function(){function sync(){var l="en";try{l=localStorage.getItem("lang")||"en"}catch(e){}
document.querySelectorAll("select").forEach(function(sel){
  var vals=[].map.call(sel.options,function(o){return o.value});
  if(vals.indexOf("ur")>-1&&vals.indexOf("ar")>-1&&vals.indexOf(l)>-1&&sel.value!==l)sel.value=l;});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",sync);else sync();
setTimeout(sync,700);})();
