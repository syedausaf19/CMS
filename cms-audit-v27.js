/* CMS by Branleash — audit v27: one SVG icon set (sidebar/nav/cards/hub),
   sidebar grouping, hub root links. Labels stay as text so the 15-language
   dictionary keeps translating them. */
(function(){"use strict";
var P={
dashboard:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
command:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
customers:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
sources:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
deals:'<path d="M3 4h18l-7 8v6l-4 2v-8L3 4z"/>',
tasks:'<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
timeline:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
tickets:'<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
segments:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.5 6.5M12 12H3"/>',
automation:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/>',
folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
assistant:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
templates:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
approvals:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 11.5 2 2 4-4"/>',
forms:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
reports:'<path d="M3 3v18h18"/><path d="M8 17v-6M13 17V7M18 17v-9"/>',
reviews:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
services:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
subscription:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
checkout:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8"/>',
team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.2a6.5 6.5 0 0 1 4 5.8"/>',
agency:'<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M2 21h20M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-3h4v3"/>',
licence:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 17a3 3 0 0 1 6 0M14 9h5M14 13h5"/>',
integrations:'<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0V7z"/><path d="M12 16v5"/>',
guide:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
faq:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5M9 21v-6h6v6"/>',
globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 8a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>',
trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
pen:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
hub:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="3" r="2"/><circle cx="21" cy="12" r="2"/><circle cx="12" cy="21" r="2"/><circle cx="3" cy="12" r="2"/><path d="M12 5v4M19 12h-4M12 19v-4M5 12h4"/>',
bio:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
cart:'<circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/>',
channels:'<path d="M4.9 19.1a10 10 0 0 1 0-14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M19.1 4.9a10 10 0 0 1 0 14.2"/><circle cx="12" cy="12" r="2"/>',
contacts:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><circle cx="12" cy="9" r="2.5"/><path d="M8.5 15a3.5 3.5 0 0 1 7 0"/>',
esign:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
login:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
partner:'<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a2 2 0 0 0-2.8 0l-.6.6a2 2 0 0 1-2.8 0L6.2 7.1a2 2 0 0 0-2.8 0L2 8.5"/><path d="m21 3-2.3 2.3a2 2 0 0 0 0 2.8l2.4 2.4a2 2 0 0 0 2.8 0L21 13.8"/>',
resetpassword:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><rect x="10" y="12" width="5" height="4" rx="1"/><path d="M11.5 12v-1.5a1 1 0 0 1 2 0V12"/>',
socialinbox:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8.5 10.5h7M8.5 13.5h4"/>',
status:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
terms:'<path d="M12 3v18M5 7l7-4 7 4"/><path d="M3 13l2-6 2 6a3.5 3.5 0 0 1-4 0zM17 13l2-6 2 6a3.5 3.5 0 0 1-4 0z"/><path d="M8 21h8"/>'};
var ALIAS={"reset-password":"resetpassword","social_inbox":"socialinbox","index":"home"};
function svg(k){return '<span class="cms-ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">'+(P[k]||P.home)+'</svg></span>';}
/* Emoji/tofu strip: leading pictographs, variation selectors, ZWJ sequences
   and replacement chars never render as icons — the SVG set above does. */
var EMOJI=/^[\s\uFE0F\uFFFD]*(?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\uFFFD]+(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]+)*)\s*/u;
function stripEmoji(el){
 if(!el)return;
 /* Icon chips (support.js/audit SVG) may sit before the emoji text —
    walk past them and strip the first real text node. */
 var nodes=Array.prototype.slice.call(el.childNodes);
 for(var i=0;i<nodes.length;i++){
  var n=nodes[i];
  if(n.nodeType===1){
   if(n.querySelector&&n.querySelector("svg,img"))continue;
   if(/^(SPAN|B|STRONG|I)$/.test(n.tagName)&&EMOJI.test(n.textContent||"")&&
      !(n.textContent||"").replace(EMOJI,"").trim()){n.remove();continue;}
   if(/^(SPAN|B|STRONG)$/.test(n.tagName)){stripEmoji(n);return;}
   return;
  }
  if(n.nodeType===3){
   if(!n.nodeValue.trim())continue;
   var v=n.nodeValue.replace(EMOJI,"");
   if(v!==n.nodeValue)n.nodeValue=v;
   return;
  }
 }
}
function keyFor(a){
 var h=(a.getAttribute("href")||"").split("#")[0].split("?")[0].replace(/^\//,"").replace(/\.html$/,"");
 if(ALIAS[h])return ALIAS[h];
 if(P[h])return h;
 var t=(a.textContent||"").toLowerCase();
 if(/pricing|plan|subscribe/.test(t))return"subscription";
 if(/feature|service/.test(t))return"services";
 if(/how|guide/.test(t))return"guide";
 if(/review/.test(t))return"reviews";
 if(/faq/.test(t))return"faq";
 if(/sign|login/.test(t))return"login";
 if(/trial|start/.test(t))return"gift";
 if(/cart|checkout/.test(t))return"cart";
 return"home";
}
function decorate(a){
 if(a.querySelector(".cms-ic,.rail-ic,svg")){stripEmoji(a);return;}
 stripEmoji(a);
 a.insertAdjacentHTML("afterbegin",svg(keyFor(a)));
}
var GROUPS=[["dashboard","Customers"],["tasks","Work"],["assistant","Grow"],["services","Account"]];
function runIcons(){
 document.querySelectorAll(".sidebar").forEach(function(sb){
  sb.querySelectorAll("a[href]").forEach(decorate);
  GROUPS.forEach(function(g){
   var link=sb.querySelector('a[href$="/'+g[0]+'.html"],a[href="'+g[0]+'.html"]');
   if(link&&!sb.querySelector('.sb-group[data-g="'+g[1]+'"]')){
    var d=document.createElement("div");d.className="sb-group";d.dataset.g=g[1];d.textContent=g[1];
    link.parentNode.insertBefore(d,link);
   }
  });
  var brand=sb.querySelector(".brand");if(brand)stripEmoji(brand);
  var logout=sb.querySelector(".logout");if(logout)stripEmoji(logout);
 });
 document.querySelectorAll(".topbar nav a,.hub-card a,a.card[href],nav a[href$='.html']").forEach(decorate);
 /* Headings/buttons/summaries: support.js adds an SVG chip — remove the
    emoji text next to it so no page shows emoji + SVG duplicates. */
 document.querySelectorAll("h1,h2,h3,h4,summary,button,.btn,.chip,.badge,.plan-badge,"+
  "p,li,label,.meta,.sub,.desc,.note,.empty,.promo,.stat,.card,.panel,a[href]").forEach(function(el){
  if(el.closest("select,.stars,[data-keep-emoji]"))return;
  stripEmoji(el);
 });
 document.querySelectorAll(".icon,.play").forEach(function(el){
  if(el.querySelector("svg"))return;
  var t=el.textContent||"";
  var k=/\u{1F465}/u.test(t)?"customers":/\u{1F4CA}|\u{1F4C8}/u.test(t)?"reports":/\u2705/u.test(t)?"tasks":
   /\u{1F4AC}/u.test(t)?"chat":/\u{1F30D}/u.test(t)?"globe":/\u{1F916}/u.test(t)?"assistant":
   /\u{1F3AB}/u.test(t)?"tickets":/\u{1F9E9}/u.test(t)?"segments":/\u{1F4DD}/u.test(t)?"forms":
   /\u{1F4E5}/u.test(t)?"sources":/\u2699/u.test(t)?"automation":/\u{1F4D6}|\u{1F4D6}/u.test(t)?"guide":
   /\u{1F381}/u.test(t)?"gift":/\u{1F9F9}/u.test(t)?"shield":/\u270D/u.test(t)?"pen":
   /\u{1F4E5}/u.test(t)?"sources":/\u{1F91D}/u.test(t)?"partner":/\u{1F3E2}/u.test(t)?"agency":
   /\u{1F9D1}/u.test(t)?"team":"customers";
  el.innerHTML=svg(k);
 });
 var banner=document.querySelector("[data-identity-banner]");
 if(banner&&/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(banner.textContent||"")){
  banner.innerHTML=banner.innerHTML.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]+\s*/gu,"");
 }
 var logo=document.querySelector(".topbar .logo");if(logo)stripEmoji(logo);
 /* Hub: root landings only, never /hub.html */
 document.querySelectorAll('a[href*="hub.html"]').forEach(function(a){
  try{var u=new URL(a.href);if(ROOTS[u.hostname])a.href=ROOTS[u.hostname];}catch(e){}
 });
}
var ROOTS={"marketing-outreach-lac.vercel.app":"https://marketing-outreach-lac.vercel.app",
"sccms-one.vercel.app":"https://sccms-one.vercel.app","gadms.vercel.app":"https://gadms.vercel.app",
"bms-one-delta.vercel.app":"https://bms-one-delta.vercel.app","cms-sigma-indol.vercel.app":"https://cms-sigma-indol.vercel.app",
"branleash-ai.vercel.app":"https://branleash-ai.vercel.app"};
runIcons();
/* Dynamic layers (support rail, built sidebar, translated text, panels)
   arrive after us — re-run, throttled, and never loop on our own edits. */
var busy=false,timer=null;
function schedule(){
 if(busy)return;
 clearTimeout(timer);
 timer=setTimeout(function(){busy=true;try{runIcons();}catch(e){}busy=false;},180);
}
try{new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
setTimeout(schedule,600);setTimeout(schedule,1600);setTimeout(schedule,3200);
var send=document.getElementById("send");
if(send&&document.getElementById("fromApp")){
 send.disabled=true;send.title="Sign in first";
 var msg=document.getElementById("msg");
 if(msg&&!msg.textContent)msg.textContent="Sign in with your Branleash account to send a handoff.";
 var tries=0,iv=setInterval(function(){
  tries++;
  if(window.BranleashHub&&BranleashHub.myBusinessId){
   BranleashHub.myBusinessId().then(function(id){
    if(id){send.disabled=false;send.title="";if(msg&&/Sign in/.test(msg.textContent))msg.textContent="";clearInterval(iv);}
   }).catch(function(){});
  }
  if(tries>10)clearInterval(iv);
 },1500);
}
})();
