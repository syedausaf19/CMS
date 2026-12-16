/* CMS by Branleash — audit v23: one SVG icon set (sidebar/nav/cards/hub),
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
hub:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="3" r="2"/><circle cx="21" cy="12" r="2"/><circle cx="12" cy="21" r="2"/><circle cx="3" cy="12" r="2"/><path d="M12 5v4M19 12h-4M12 19v-4M5 12h4"/>'};
function svg(k){return '<span class="cms-ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">'+(P[k]||P.home)+'</svg></span>';}
var EMOJI=/^[\s\uFE0F]*(?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]+)\s*/u;
function stripEmoji(el){
 var n=el.firstChild;
 if(n&&n.nodeType===3){var v=n.nodeValue.replace(EMOJI,"");if(v!==n.nodeValue)n.nodeValue=v;}
}
function keyFor(a){
 var h=(a.getAttribute("href")||"").split("#")[0].split("?")[0].replace(/^\//,"").replace(/\.html$/,"");
 if(P[h])return h;
 var t=(a.textContent||"").toLowerCase();
 if(/pricing|plan/.test(t))return"subscription";
 if(/feature|service/.test(t))return"services";
 if(/how|guide/.test(t))return"guide";
 if(/review/.test(t))return"reviews";
 if(/faq/.test(t))return"faq";
 if(/sign|login/.test(t))return"lock";
 if(/trial|start/.test(t))return"gift";
 return"home";
}
function decorate(a){
 if(a.querySelector(".cms-ic,.rail-ic,svg"))return;
 stripEmoji(a);
 a.insertAdjacentHTML("afterbegin",svg(keyFor(a)));
}
/* Sidebar: group + icons */
var GROUPS=[["dashboard","Customers"],["tasks","Work"],["assistant","Grow"],["services","Account"]];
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
});
/* Top nav, hub cards, card icons, identity banner */
document.querySelectorAll(".topbar nav a,.hub-card a,a.card[href]").forEach(decorate);
document.querySelectorAll(".icon").forEach(function(el){
 if(el.querySelector("svg"))return;
 var t=el.textContent||"";
 var k=/\u{1F465}/u.test(t)?"customers":/\u{1F4CA}|\u{1F4C8}/u.test(t)?"reports":/\u2705/u.test(t)?"tasks":
  /\u{1F4AC}/u.test(t)?"chat":/\u{1F30D}/u.test(t)?"globe":/\u{1F916}/u.test(t)?"assistant":
  /\u{1F3AB}/u.test(t)?"tickets":/\u{1F9E9}/u.test(t)?"segments":/\u{1F4DD}/u.test(t)?"forms":
  /\u{1F4E5}/u.test(t)?"sources":/\u2699/u.test(t)?"automation":/\u{1F4D6}/u.test(t)?"guide":
  /\u{1F381}/u.test(t)?"gift":/\u{1F9F9}/u.test(t)?"shield":/\u270D/u.test(t)?"pen":"customers";
 el.innerHTML=svg(k);
});
var banner=document.querySelector("[data-identity-banner]");
if(banner){banner.innerHTML=banner.innerHTML.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]+\s*/gu,"");}
var logo=document.querySelector(".topbar .logo");if(logo)stripEmoji(logo);
/* Hub: root landings only, never /hub.html, no unauthenticated handoff */
var ROOTS={"marketing-outreach-lac.vercel.app":"https://marketing-outreach-lac.vercel.app",
"sccms-one.vercel.app":"https://sccms-one.vercel.app","gadms.vercel.app":"https://gadms.vercel.app",
"bms-one-delta.vercel.app":"https://bms-one-delta.vercel.app","cms-sigma-indol.vercel.app":"https://cms-sigma-indol.vercel.app",
"branleash-ai.vercel.app":"https://branleash-ai.vercel.app"};
document.querySelectorAll('a[href*="hub.html"]').forEach(function(a){
 try{var u=new URL(a.href);if(ROOTS[u.hostname])a.href=ROOTS[u.hostname];}catch(e){}
});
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
