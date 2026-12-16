/* CMS v17 — international-standard buildable gaps: Ctrl+K search, onboarding,
   KPI/data-quality/pipeline-health/SLA panels, custom report builder,
   licence expiry warning, shortcuts. Browser-only; connection-phase stays
   Coming Soon. Sending = SCMS only, calculation + approval, opt-in only. */
(function () {
  "use strict";
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function db(){try{return JSON.parse(localStorage.getItem("cms4_db")||"{}")||{};}catch(e){return{};}}
  function arr(d,k){return Array.isArray(d[k])?d[k]:[];}
  function today(o){var d=new Date();d.setDate(d.getDate()+(o||0));return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function money(n){return "Rs "+Number(n||0).toLocaleString();}
  var lang="en";try{lang=localStorage.getItem("lang")||"en";}catch(e){}
  var T={
    en:{setup:"🚀 Setup checklist",kpi:"📊 Customer KPIs",dq:"🧹 Data quality",pipe:"🔥 Pipeline health",sla:"🎫 Ticket SLA",rep:"🧮 Custom report builder",run:"Run report",csv:"⬇ CSV",search:"Search customers, deals, pages…",short:"⌨️ Shortcuts: Ctrl+K search · ? help · g then d/c/p/t pages"},
    ur:{setup:"🚀 سیٹ اپ چیک لسٹ",kpi:"📊 کسٹمر KPIs",dq:"🧹 ڈیٹا کوالٹی",pipe:"🔥 پائپ لائن ہیلتھ",sla:"🎫 ٹکٹ SLA",rep:"🧮 کسٹم رپورٹ بلڈر",run:"رپورٹ چلائیں",csv:"⬇ CSV",search:"کسٹمر، ڈیل، صفحہ تلاش کریں…",short:"⌨️ شارٹ کٹس: Ctrl+K تلاش · ? مدد"},
    hi:{setup:"🚀 सेटअप चेकलिस्ट",kpi:"📊 ग्राहक KPI",dq:"🧹 डेटा गुणवत्ता",pipe:"🔥 पाइपलाइन हेल्थ",sla:"🎫 टिकट SLA",rep:"🧮 कस्टम रिपोर्ट बिल्डर",run:"रिपोर्ट चलाएँ",csv:"⬇ CSV",search:"ग्राहक, डील, पेज खोजें…",short:"⌨️ शॉर्टकट: Ctrl+K खोज · ? मदद"},
    ar:{setup:"🚀 قائمة الإعداد",kpi:"📊 مؤشرات العملاء",dq:"🧹 جودة البيانات",pipe:"🔥 صحة خط الصفقات",sla:"🎫 SLA التذاكر",rep:"🧮 منشئ التقارير",run:"تشغيل التقرير",csv:"⬇ CSV",search:"ابحث عن عميل أو صفقة أو صفحة…",short:"⌨️ اختصارات: Ctrl+K بحث · ? مساعدة"},
    fa:{setup:"🚀 چک‌لیست راه‌اندازی",kpi:"📊 شاخص‌های مشتری",dq:"🧹 کیفیت داده",pipe:"🔥 سلامت خط فروش",sla:"🎫 SLA تیکت",rep:"🧮 گزارش‌ساز سفارشی",run:"اجرای گزارش",csv:"⬇ CSV",search:"جستجوی مشتری، معامله، صفحه…",short:"⌨️ میانبر: Ctrl+K جستجو · ? راهنما"}
  };
  var t=T[lang]||T.en;
  var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  function panel(title,body){return '<section class="card cms17" style="margin:16px 0" aria-label="'+esc(title)+'"><h3>'+esc(title)+"</h3>"+body+"</section>";}
  function table(head,rows){return '<div style="overflow:auto"><table><thead><tr>'+head.map(function(h){return "<th>"+esc(h)+"</th>";}).join("")+"</tr></thead><tbody>"+
    (rows.length?rows.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+c+"</td>";}).join("")+"</tr>";}).join(""):'<tr><td colspan="'+head.length+'">—</td></tr>')+"</tbody></table></div>";}
  function insert(html){var m=document.querySelector("main")||document.body;var d=document.createElement("div");d.innerHTML=html;m.appendChild(d);}
  function csv(name,rows){var s=rows.map(function(r){return r.map(function(v){var x=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';}).join(",");}).join("\n");
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/csv"}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},500);}

  /* Licence expiry warning every page */
  try{
    if(window.CMS15&&CMS15.load){var st=CMS15.load(),lic=st&&st.licence;
      if(lic&&lic.expiry){var days=Math.round((new Date(lic.expiry+"T00:00:00")-new Date(today(0)+"T00:00:00"))/86400000);
        if(days<14){var b=document.createElement("div");b.setAttribute("role","alert");
          b.style.cssText="position:sticky;top:0;z-index:9999;padding:10px 16px;text-align:center;font-weight:600;background:var(--cms-warn,#f57f17);color:#1a1a1a";
          b.innerHTML=(days<0?"⚠️ Licence expired on ":"⚠️ Licence expires in "+days+" day(s) on ")+esc(lic.expiry)+' — <a href="/licence.html">Licence Centre</a>';
          document.body.insertBefore(b,document.body.firstChild);}}}
  }catch(e){}

  var d=db(),cust=arr(d,"customers"),deals=arr(d,"deals"),tasks=arr(d,"tasks"),tickets=arr(d,"tickets");
  var real=cust.filter(function(c){return String(c.name||"").indexOf("Sample —")!==0;});
  var open=deals.filter(function(x){return x.stage!=="Won"&&x.stage!=="Lost";});
  var won=deals.filter(function(x){return x.stage==="Won";}),lost=deals.filter(function(x){return x.stage==="Lost";});

  if(page==="dashboard.html"){
    var steps=[
      ["Add your first real customer",real.length>0,"customers.html"],
      ["Create a deal in the pipeline",deals.some(function(x){return String(x.title||"").indexOf("Sample")!==0;}),"deals.html"],
      ["Set a follow-up task",tasks.length>0,"tasks.html"],
      ["Build a segment (opted-in only)",arr(d,"segments").length>0,"segments.html"],
      ["Choose a licence (Direct / Pack / White-Label)",!!(window.CMS15&&CMS15.load()&&CMS15.load().licence&&CMS15.load().licence.type),"licence.html"],
      ["Export a backup",localStorage.getItem("cms17_backup")==="1","reports.html"]];
    var done=steps.filter(function(s){return s[1];}).length;
    insert(panel(t.setup,"<p>"+done+"/"+steps.length+" done — one step at a time. Sending stays in SCMS with calculation + approval; bulk DM is prohibited.</p>"+
      table(["","Step",""],steps.map(function(s){return [s[1]?"✅":"⬜",esc(s[0]),'<a href="/'+s[2]+'">Open</a>'];}))));
    var conv=(won.length+lost.length)?Math.round(won.length/(won.length+lost.length)*100):0;
    var consent=cust.length?Math.round(cust.filter(function(c){return c.optin;}).length/cust.length*100):0;
    insert(panel(t.kpi,table(["KPI","Value"],[
      ["Customers",cust.length],["Opted-in",consent+"%"],["Open pipeline",money(open.reduce(function(a,x){return a+Number(x.value||0);},0))],
      ["Won deals",won.length+" ("+money(won.reduce(function(a,x){return a+Number(x.value||0);},0))+")"],["Win rate",conv+"%"],
      ["Overdue tasks",tasks.filter(function(x){return !x.done&&x.due&&x.due<today(0);}).length],
      ["Open tickets",tickets.filter(function(x){return x.status!=="Resolved";}).length]])));
  }
  if(page==="customers.html"){
    var phones={},dup=0;cust.forEach(function(c){var p=String(c.phone||"").replace(/\D/g,"");if(p.length>=7){if(phones[p])dup++;phones[p]=1;}});
    insert(panel(t.dq,table(["Check","Count","Fix"],[
      ["Missing phone",cust.filter(function(c){return !c.phone;}).length,"Add phone — no message without a number"],
      ["Missing email",cust.filter(function(c){return !c.email;}).length,"Add email for reports/invoices"],
      ["Missing city",cust.filter(function(c){return !c.city;}).length,"City helps segment by area"],
      ["No consent proof",cust.filter(function(c){return !c.optin;}).length,"Opt-in proof first — never message without it"],
      ["Possible duplicate phones",dup,"Use duplicate merge above"],
      ["Social leads",cust.filter(function(c){return c.sourceChannel||c.handle;}).length,"Reply inside the 24-hour window via SCMS"]])+
      "<p>Large list? Use search + saved views; export CSV from Reports. Nothing is silently cut.</p>"));
  }
  if(page==="deals.html"){
    var stages=["New","Contacted","Qualified","Quoted","Negotiation","Won","Lost"];
    insert(panel(t.pipe,table(["Stage","Deals","Value"],stages.map(function(s){var x=deals.filter(function(y){return y.stage===s;});
      return [esc(s),x.length,money(x.reduce(function(a,y){return a+Number(y.value||0);},0))];}))+
      "<p>⚠️ Stuck (close date passed, still open): <b>"+open.filter(function(x){return x.close&&x.close<today(0);}).length+
      "</b> · Closing this month: <b>"+open.filter(function(x){return String(x.close||"").slice(0,7)===today(0).slice(0,7);}).length+"</b></p>"));
  }
  if(page==="tickets.html"){
    var openT=tickets.filter(function(x){return x.status!=="Resolved";});
    insert(panel(t.sla,table(["Bucket","Tickets"],[
      ["Open",openT.length],["High priority",openT.filter(function(x){return /high|urgent/i.test(x.priority||"");}).length],
      ["Older than 3 days",openT.filter(function(x){return x.at&&x.at<today(-3);}).length],
      ["Resolved",tickets.filter(function(x){return x.status==="Resolved";}).length]])+
      "<p>SLA target: first reply same working day. Auto-escalation on server: Coming Soon.</p>"));
  }
  if(page==="tasks.html"){
    insert(panel("🗓️ Follow-up load",table(["Bucket","Tasks"],[
      ["Overdue",tasks.filter(function(x){return !x.done&&x.due&&x.due<today(0);}).length],
      ["Today",tasks.filter(function(x){return !x.done&&x.due===today(0);}).length],
      ["Next 7 days",tasks.filter(function(x){return !x.done&&x.due>today(0)&&x.due<=today(7);}).length],
      ["Done",tasks.filter(function(x){return x.done;}).length]])));
  }
  if(page==="reports.html"){
    insert(panel(t.rep,'<label>Collection <select id="c17col"><option>customers</option><option>deals</option><option>tasks</option><option>tickets</option></select></label> '+
      '<label>Group by <select id="c17grp"><option>city</option><option>tag</option><option>source</option><option>stage</option><option>status</option></select></label> '+
      '<button type="button" id="c17run">'+esc(t.run)+'</button> <button type="button" id="c17csv">'+esc(t.csv)+'</button><div id="c17out"></div>'+
      "<p>Won this month vs last month is in the forecast above. Cloud/team sync: Coming Soon.</p>"));
    var lastRows=[];
    function run(){var col=document.getElementById("c17col").value,grp=document.getElementById("c17grp").value,map={};
      arr(db(),col).forEach(function(x){var k=String(x[grp]||"—");map[k]=map[k]||{n:0,v:0};map[k].n++;map[k].v+=Number(x.value||0);});
      lastRows=Object.keys(map).sort().map(function(k){return [k,map[k].n,map[k].v];});
      document.getElementById("c17out").innerHTML=table([grp,"Count","Value"],lastRows.map(function(r){return [esc(r[0]),r[1],money(r[2])];}));}
    document.getElementById("c17run").addEventListener("click",run);
    document.getElementById("c17csv").addEventListener("click",function(){if(!lastRows.length)run();csv("cms-custom-report.csv",[["Group","Count","Value"]].concat(lastRows));localStorage.setItem("cms17_backup","1");});
  }
  if(page==="automation.html"){
    insert(panel("🧪 Rule dry-run (no sending)","<p>Matching opted-in customers right now: <b>"+
      cust.filter(function(c){return c.optin;}).length+"</b> of "+cust.length+
      ". A rule never sends by itself — calculation + your approval in SCMS first. Server 24/7 runner: Coming Soon.</p>"));
  }
  if(page==="segments.html"){
    insert(panel("🎯 Segment compare",table(["Segment","Members","Opted-in"],arr(d,"segments").map(function(s){
      var mem=cust.filter(function(c){return !s.tag||c.tag===s.tag;});
      return [esc(s.name||"—"),mem.length,mem.filter(function(c){return c.optin;}).length];}))+
      "<p>Only opted-in members count in the send calculation.</p>"));
  }

  /* Ctrl+K global search + shortcuts */
  var PAGES=[["dashboard.html","Dashboard"],["customers.html","Customers"],["deals.html","Deals / Pipeline"],["tasks.html","Tasks"],["tickets.html","Tickets"],
    ["segments.html","Segments"],["automation.html","Automation"],["templates.html","Templates"],["forms.html","Forms"],["reports.html","Reports"],
    ["licence.html","Licence & White-Label"],["inbox.html","Inbox"],["timeline.html","Timeline"],["guide.html","User Guide"],["https://cms-sigma-indol.vercel.app","Branleash Hub"],["bio.html","Bio Links"],["esign.html","E-Sign"]];
  var ov=document.createElement("div");ov.id="cms17search";ov.style.cssText="display:none;position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);padding:8vh 16px";
  ov.innerHTML='<div role="dialog" aria-label="Search" style="max-width:560px;margin:auto;background:var(--cms-card,#fff);color:var(--cms-text,#111);border-radius:14px;padding:16px">'+
    '<input id="cms17q" type="search" placeholder="'+esc(t.search)+'" style="width:100%;padding:12px" aria-label="Search"><div id="cms17res" style="max-height:50vh;overflow:auto;margin-top:10px"></div>'+
    "<p>"+esc(t.short)+"</p></div>";
  document.body.appendChild(ov);
  function openSearch(){ov.style.display="block";var q=document.getElementById("cms17q");q.value="";render("");q.focus();}
  function render(q){q=q.toLowerCase();var hits=[];
    PAGES.forEach(function(p){if(p[1].toLowerCase().indexOf(q)>-1)hits.push(p);});
    var dd=db();arr(dd,"customers").forEach(function(c){if(String(c.name||"").toLowerCase().indexOf(q)>-1&&q)hits.push(["customers.html","👤 "+c.name]);});
    arr(dd,"deals").forEach(function(x){if(String(x.title||"").toLowerCase().indexOf(q)>-1&&q)hits.push(["deals.html","🤝 "+x.title]);});
    document.getElementById("cms17res").innerHTML=hits.slice(0,30).map(function(h){
      return '<div style="padding:8px"><a href="/'+h[0]+'">'+esc(h[1])+"</a></div>";}).join("")||"<p>—</p>";}
  ov.addEventListener("click",function(e){if(e.target===ov)ov.style.display="none";});
  document.getElementById("cms17q").addEventListener("input",function(e){render(e.target.value);});
  var gPending=false;
  document.addEventListener("keydown",function(e){
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSearch();return;}
    if(e.key==="Escape"){ov.style.display="none";return;}
    var tag=(e.target&&e.target.tagName)||"";if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
    if(e.key==="?"){alert(t.short);return;}
    if(gPending){gPending=false;var map={d:"dashboard.html",c:"customers.html",p:"deals.html",t:"tasks.html",r:"reports.html",l:"licence.html"};
      if(map[e.key])location.href="/"+map[e.key];return;}
    if(e.key==="g")gPending=true;
  });
})();

/* Contrast fix: light-background banners/badges always carry dark text (dark
   mode used to inherit near-white body text onto pale yellow/green), muted
   text is readable in both themes, checklist links stay clearly visible. */
(function(){try{
  var dark=false; try{dark=localStorage.getItem("lm_dark")==="1";}catch(e){}
  var css=[
    '[style*="#fff3cd"],[style*="#fff8e1"]{color:#4a3800!important}',
    '[style*="#fff3cd"] a,[style*="#fff8e1"] a{color:#7a4d00!important;text-decoration:underline}',
    '[style*="#fdecea"]{color:#5f1a12!important}',
    '[style*="#fdecea"] a{color:#8f2418!important;text-decoration:underline}',
    '[style*="#e6f4ec"],[style*="#e8f6ef"],[style*="#eefaf3"]{color:#14352a!important}',
    '[style*="#e6f4ec"] a,[style*="#e8f6ef"] a,[style*="#eefaf3"] a{color:#0a5c3a!important;text-decoration:underline}',
    'html body .v16-strip,html body .v16-card{color:#14352a!important}',
    'html body .v16-strip span{color:#14352a!important}',
    '#setupList a{font-weight:700;text-decoration:underline}',
    dark ? 'html body .meta,html body .empty,html body .sub,html body .hint,html body .stat span{color:#c9d8cf!important}'
         : 'html body .meta,html body .empty,html body .sub,html body .hint,html body .stat span{color:#3f5047!important}',
    dark ? '::placeholder{color:#9fb3ae!important}' : '::placeholder{color:#5a6b62!important}'
  ].join("\n");
  var st=document.createElement("style"); st.id="bl-contrast-fix"; st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
}catch(e){}})();
