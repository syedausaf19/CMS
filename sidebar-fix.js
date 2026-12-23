/* Branleash sidebar guarantee (owner screenshots 2026-12-16):
   1) Sidebar kabhi gayab nahi: logged-out class ki wajah se app page ka
      sidebar hide nahi hoga. Sirf asal public pages par, jab signed-in
      na ho, sidebar chhupta hai.
   2) Menu button sirf AIK: alag alag layers (micro-fix / audit-fix /
      pro shell) apna apna Menu bana deti thi — do Menu aik saath aa
      jate thay. Ab pehla (sidebar wala) rehta hai, baaki hat jate hain.
   3) Jin app pages par sidebar tha hi nahi, wahan sidebar ban jata hai.
   Koi data, price ya sending logic nahi chhedta.
   4) Sidebar icon + NAAM: rail-label chhupana band, sidebar 248px,
      har link par label lazmi (na ho to aria-label/title se banta hai).
   5) Menu dedupe har fixed "Menu" button par, id jo bhi ho. */
(function(){"use strict";
var APP="cms", COLOR="#571423";
var PUBLIC_HIDE=["index.html", "login.html", "hub.html", "partner.html", "reset-password.html", "terms.html"];
var BUILD_PAGES=["bio.html", "channels.html", "contacts.html", "esign.html", "social_inbox.html", "status.html", "subscription.html"];
var NAV=[["dashboard.html", "Dashboard"], ["command.html", "Command Center"], ["customers.html", "Customers"], ["sources.html", "Contact Sources"], ["deals.html", "Pipeline"], ["tasks.html", "Tasks"], ["timeline.html", "Timeline"], ["tickets.html", "Tickets"], ["segments.html", "Segments"], ["automation.html", "Automation"], ["folder.html", "Customer Folder"], ["assistant.html", "AI Assistant"], ["inbox.html", "Inbox"], ["templates.html", "Templates"], ["approvals.html", "Approvals"], ["forms.html", "Lead Forms"], ["reports.html", "Reports"], ["reviews.html", "Reviews"], ["services.html", "Services"], ["subscription.html", "Subscription"], ["checkout.html", "Checkout"], ["team.html", "Team"], ["agency.html", "Agency"], ["licence.html", "Licence & White-Label"], ["integrations.html", "Integrations"], ["guide.html", "User Guide"], ["faq.html", "FAQs"]];
var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
function signedIn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||"";
  if(/^sb-.*-auth-token(\.\d+)?$/.test(k)){var v=localStorage.getItem(k)||"";
    if(v.length>20&&(v.indexOf("access_token")>-1||v.indexOf("refresh_token")>-1))return true;}}}catch(e){}return false;}
function css(){
  if(document.getElementById("bl-sidebar-fix-css"))return;
  var s=document.createElement("style");s.id="bl-sidebar-fix-css";
  s.textContent=
   "html body .sidebar,html body .pro-rail{visibility:visible!important;opacity:1!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;grid-template-columns:none!important}"+
   "html[lang=ur] body .sidebar a,html[lang=ur] body .sidebar .rail-label,html[lang=ur] body .sidebar .bl-nav-label{white-space:normal!important;word-break:keep-all!important}"+
   /* Owner screenshot fix: sidebar sirf icons nahi — icon + naam har page */
   "html:root{--rail-w:264px!important}"+
   "html body .sidebar .rail-label,html body .pro-rail .rail-label,html body .side .rail-label,html body .sidebar .bl-nav-label,html body .pro-rail .bl-nav-label{position:static!important;width:auto!important;height:auto!important;clip:auto!important;clip-path:none!important;overflow:visible!important;opacity:1!important;visibility:visible!important;font-size:14.5px!important;line-height:1.3!important;max-width:none!important;text-align:start!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;flex:1 1 auto!important;min-width:0!important}"+
   "html body .sidebar a,html body .sidebar .logout,html body .pro-rail a{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:11px!important;width:auto!important;height:auto!important;min-height:42px!important;padding:9px 12px!important;text-align:start!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;border-radius:10px!important}"+
   "html body .sidebar a svg,html body .sidebar .logout svg,html body .pro-rail a svg{flex:0 0 auto!important;width:22px!important;height:22px!important}"+
   "html body .sidebar .brand{display:flex!important;align-items:center!important;gap:10px!important;text-align:start!important}"+
   "html body .sidebar .brandsub{display:block!important;visibility:visible!important;opacity:.9!important}"+
   "@media(min-width:901px){html body .sidebar,html body .pro-rail{width:264px!important;min-width:264px!important;flex:0 0 264px!important;align-items:stretch!important;overflow-y:auto!important;overflow-x:hidden!important;padding:16px 12px!important}"+
   "html body.pro-has-rail{padding-left:264px!important}"+
   "html[dir=rtl] body.pro-has-rail{padding-left:0!important;padding-right:264px!important}}"+
   "@media(max-width:900px){html body .sidebar,html body .pro-rail{width:min(300px,88vw)!important;min-width:0!important;max-width:88vw!important;align-items:stretch!important;overflow-y:auto!important;overflow-x:hidden!important;padding:16px 12px!important}}"+

   "html.bl-public-hide body .sidebar{display:none!important}"+
   "#blMenuBtn{display:none}"+
   ".sidebar.bl-built{position:fixed!important;top:0;bottom:0;inset-inline-start:0;width:262px;z-index:99990;"+
   "background:"+COLOR+";color:#fff;padding:18px 14px;overflow-y:auto;box-shadow:4px 0 24px rgba(0,0,0,.22);"+
   "display:flex;flex-direction:column;gap:2px;font:600 14px system-ui,sans-serif}"+
   ".sidebar.bl-built .brand{font-size:19px;font-weight:900;text-align:center}"+
   ".sidebar.bl-built .brandsub{font-size:11.5px;text-align:center;opacity:.9;margin-bottom:12px}"+
   ".sidebar.bl-built a{color:#fff!important;text-decoration:none;padding:9px 12px;border-radius:9px;display:block}"+
   ".sidebar.bl-built a:hover{background:rgba(255,255,255,.16)}"+
   ".sidebar.bl-built a.active{background:#fff;color:"+COLOR+"!important;font-weight:800}"+
   "body.bl-has-built{padding-inline-start:262px}"+
   "@media(max-width:900px){"+
   "body.bl-has-built{padding-inline-start:0}"+
   ".sidebar.bl-built{transform:translateX(-110%);transition:transform .22s ease;width:min(284px,86vw)}"+
   "html[dir=rtl] .sidebar.bl-built{transform:translateX(110%)}"+
   ".sidebar.bl-built.bl-open{transform:translateX(0)!important}"+
   "html body .sidebar.bl-open{transform:translateX(0)!important}"+
   "#blMenuBtn{display:inline-flex!important;position:fixed;top:12px;inset-inline-start:12px;z-index:99997;"+
   "align-items:center;gap:8px;background:"+COLOR+";color:#fff;border:2px solid #fff;border-radius:11px;"+
   "min-height:46px;padding:9px 14px;font:800 14px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}}";
  (document.head||document.documentElement).appendChild(s);
}
function sidebars(){return Array.prototype.slice.call(document.querySelectorAll(".sidebar"));}
function dedupeSidebars(){
  var list=sidebars(); if(list.length<2)return;
  list.sort(function(a,b){
    var score=function(el){return el.querySelectorAll("a[href]").length-(el.classList.contains("bl-built")?100:0);};
    return score(b)-score(a);});
  list.slice(1).forEach(function(el){el.remove();});
  if(!document.querySelector(".sidebar.bl-built"))document.body.classList.remove("bl-has-built");
}
function buildSidebar(){
  if(document.querySelector(".sidebar,.pro-rail,.side"))return;
  if(BUILD_PAGES.indexOf(page)<0)return;
  var sb=document.createElement("div");sb.className="sidebar bl-built";
  sb.setAttribute("aria-label",APP.toUpperCase()+" menu");
  var html='<div class="brand">Branleash</div><div class="brandsub">'+APP.toUpperCase()+
    ' by Branleash<br>Business, On Your Command.</div>';
  NAV.forEach(function(n){html+='<a href="/'+n[0]+'"'+(n[0]===page?' class="active" aria-current="page"':'')+'>'+n[1]+'</a>';});
  html+='<button type="button" class="logout" style="margin-top:12px;background:transparent;color:#fff;'+
    'border:2px solid #fff;border-radius:10px;min-height:42px;font-weight:800;cursor:pointer" '+
    'onclick="try{logout()}catch(e){location.href=\'/login.html\'}">Logout</button>';
  sb.innerHTML=html;document.body.appendChild(sb);
  document.body.classList.add("bl-has-built");
}
function menuButtons(){
  var seen=[],out=[];
  ["#proMenuBtn","#afMenuBtn","#blMenuBtn",".pro-menu-btn","#burger",".v27-burger",".v28-burger"].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(b){if(seen.indexOf(b)<0){seen.push(b);out.push(b);}});});
  /* koi bhi fixed/top-level "Menu" button (id kuch bhi ho) duplicate hai */
  document.querySelectorAll("button,[role=button]").forEach(function(b){
    if(seen.indexOf(b)>=0)return;
    var txt=(b.textContent||"").replace(/\s+/g," ").trim().toLowerCase();
    var aria=(b.getAttribute("aria-label")||"").toLowerCase();
    if(txt!=="menu"&&aria!=="open menu")return;
    var fixed=false;
    try{var cs=getComputedStyle(b);fixed=(cs.position==="fixed"||cs.position==="sticky");}catch(e){}
    if(fixed||b.parentNode===document.body){seen.push(b);out.push(b);}
  });
  out.sort(function(a,b){return (a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)?-1:1;});
  return out;
}

function ensureLabels(){
  document.querySelectorAll(".sidebar a,.pro-rail a,.sidebar .logout").forEach(function(el){
    var lab=el.querySelector(".rail-label,.bl-nav-label");
    var txt=(el.textContent||"").replace(/\s+/g," ").trim();
    if(lab&&!lab.textContent.trim())txt="";
    if(txt)return;
    var name=el.getAttribute("aria-label")||el.getAttribute("title")||el.getAttribute("data-label")||"";
    if(!name){var href=(el.getAttribute("href")||"").split("/").pop().replace(/\.html.*$/,"").replace(/[-_]/g," ");
      name=href?href.replace(/\b\w/g,function(c){return c.toUpperCase();}):"Menu";}
    if(!lab){lab=document.createElement("span");lab.className="bl-nav-label";el.appendChild(lab);}
    lab.textContent=name;
    if(!el.getAttribute("aria-label"))el.setAttribute("aria-label",name);
  });
}
function dedupeMenu(){
  var btns=menuButtons(); if(btns.length<2)return;
  var keep=btns[0];
  btns.slice(1).forEach(function(b){
    if(b.id==="afMenuBtn"){var c=document.getElementById("afDrawerClose");if(c)c.remove();}
    if(b.id==="proMenuBtn"){var sc=document.getElementById("proScrim");if(sc)sc.remove();}
    b.remove();});
  return keep;
}
function ensureMenu(){
  if(menuButtons().length)return;
  var sb=document.querySelector(".sidebar"); if(!sb)return;
  if(document.documentElement.classList.contains("bl-public-hide"))return;
  var b=document.createElement("button");b.id="blMenuBtn";b.type="button";
  b.setAttribute("aria-label","Open menu");b.setAttribute("aria-expanded","false");
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" '+
    'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu';
  b.addEventListener("click",function(){
    var open=sb.classList.toggle("bl-open");
    sb.classList.toggle("af-open",open);sb.classList.toggle("pro-open",open);
    document.body.classList.toggle("pro-nav-open",open);
    b.setAttribute("aria-expanded",open?"true":"false");});
  sb.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a")){
    sb.classList.remove("bl-open","af-open","pro-open");
    document.body.classList.remove("pro-nav-open");
    b.setAttribute("aria-expanded","false");}});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"){
    sb.classList.remove("bl-open","af-open","pro-open");
    document.body.classList.remove("pro-nav-open");}});
  document.body.appendChild(b);
}
function visibility(){
  var sb=document.querySelector(".sidebar");
  var hide=sb&&PUBLIC_HIDE.indexOf(page)>=0&&!signedIn();
  document.documentElement.classList.toggle("bl-public-hide",!!hide);
  if(sb&&!hide){
    /* app page: sidebar wapas, chahe kisi layer ne logged-out samjha ho */
    document.documentElement.classList.remove("bl-logged-out");
    if(document.body)document.body.classList.remove("bl-logged-out");
    if(sb.style.display==="none")sb.style.display="";
    if(sb.style.visibility==="hidden")sb.style.visibility="";
  }
}

/* 6) Sidebar text hamesha parha jaye (owner screenshot: green par kaale naam).
   Asal wajah: background aik layer pin karti thi (gehra green), text doosri
   layer owner colour se gintee thi — owner rang halka/teal ho to text kaala
   ban jata tha aur gehre background par ghayab. Ab yeh aakhri layer asal
   rendered background naapti hai: darmiyana rang ho to use gehra karke safed
   text, gehra ho to safed text, halka sidebar (Branleash AI) ho to kaala
   text. Inline !important hai, koi stylesheet layer ise ulta nahi sakti. */
function blParseRGB(s){s=String(s||"");
  var m=/color\((?:srgb|display-p3)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/.exec(s);
  if(m){if(m[4]!==undefined&&parseFloat(m[4])===0)return null;
    return [parseFloat(m[1])*255,parseFloat(m[2])*255,parseFloat(m[3])*255];}
  m=/rgba?\(([^)]+)\)/.exec(s);
  if(m){var p=m[1].replace(/\//g," ").split(/[,\s]+/).filter(Boolean).map(function(x){
      return x.indexOf("%")>-1?parseFloat(x)*2.55:parseFloat(x);});
    if(p.length>3&&p[3]===0)return null;return p.slice(0,3);}
  m=/hsla?\(([^)]+)\)/.exec(s);
  if(m){var q=m[1].replace(/\//g," ").split(/[,\s]+/).filter(Boolean);
    if(q.length>3&&parseFloat(q[3])===0)return null;
    var h=((parseFloat(q[0])%360)+360)%360/360,
        sat=parseFloat(q[1])/100,li=parseFloat(q[2])/100;
    function hue(p2,q2,t){if(t<0)t+=1;if(t>1)t-=1;
      if(t<1/6)return p2+(q2-p2)*6*t;if(t<1/2)return q2;
      if(t<2/3)return p2+(q2-p2)*(2/3-t)*6;return p2;}
    if(sat===0)return [li*255,li*255,li*255];
    var qv=li<0.5?li*(1+sat):li+sat-li*sat,pv=2*li-qv;
    return [hue(pv,qv,h+1/3)*255,hue(pv,qv,h)*255,hue(pv,qv,h-1/3)*255];}
  return null;}

var built=false;
function run(){
  try{css();visibility();dedupeSidebars();ensureLabels();dedupeMenu();ensureMenu();ensureLabels();applyContrast();}catch(e){}
}
function runBuild(){
  try{if(!built){buildSidebar();built=!!document.querySelector(".sidebar.bl-built");}run();}catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,400);setTimeout(runBuild,900);setTimeout(run,1800);setTimeout(run,3500);setTimeout(run,6500);
window.addEventListener("storage",run);
try{var t=null;new MutationObserver(function(ms){if(ms&&ms.length&&ms.every(function(m){return m.type==="attributes"&&m.attributeName!=="style";}))return;clearTimeout(t);t=setTimeout(run,60);})
  .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});}catch(e){}
})();
