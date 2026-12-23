/* CMS v32 — fail-closed sign-in guard (audit 23 Dec: dashboard/customers
   opened signed-out and showed Logout). Runs in <head> via conn.js on every
   page, before body render. Protected app pages need a real Supabase session
   token in this browser; no token (or CDN/backend failure) = login page,
   never the inside. Public pages stay public; Logout is hidden signed-out. */
(function(){
  var PROTECTED={"dashboard.html":1,"customers.html":1,"segments.html":1,"tasks.html":1,"deals.html":1,"tickets.html":1,"timeline.html":1,"templates.html":1,"automation.html":1,"reports.html":1,"sources.html":1,"team.html":1,"inbox.html":1,"social_inbox.html":1,"approvals.html":1,"assistant.html":1,"command.html":1,"integrations.html":1,"subscription.html":1,"channels.html":1,"contacts.html":1,"folder.html":1,"esign.html":1,"agency.html":1,"cart.html":1,"checkout.html":1};
  var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  if(page&&page.indexOf(".")===-1)page+=".html";
  if(!page)page="index.html";
  function signedIn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||"";
    if(/^sb-.*-auth-token(\.\d+)?$/.test(k)){var v=localStorage.getItem(k)||"";
      try{var o=JSON.parse(v);var t=o&&(o.access_token||(o.currentSession&&o.currentSession.access_token));
        if(t&&String(t).length>20)return true;}catch(e){
        if(v.length>40&&v.indexOf("access_token")>-1)return true;}}}}catch(e){}return false;}
  window.__cmsSignedIn=signedIn();
  if(PROTECTED[page]&&!window.__cmsSignedIn){
    var lang="";try{lang=new URLSearchParams(location.search).get("lang")||localStorage.getItem("lang")||"";}catch(e){}
    location.replace("/login.html?next="+encodeURIComponent(page)+(lang?"&lang="+encodeURIComponent(lang):""));
    return;
  }
  if(!window.__cmsSignedIn){
    var st=document.createElement("style");st.id="cms32SignedOut";
    st.textContent=".logout,[data-cms-logout]{display:none!important}";
    (document.head||document.documentElement).appendChild(st);
    document.addEventListener("DOMContentLoaded",function(){
      document.querySelectorAll("button,a").forEach(function(b){
        var t=(b.textContent||"").replace(/\s+/g," ").trim();
        if(/^(🚪\s*)?(Logout|Log out|لاگ آؤٹ)$/i.test(t))b.style.display="none";});
    });
  }
})();
/* CMS v32 — CDN-failure guard. If the Supabase library cannot load
   (offline / CDN blocked), pages used to die at createClient and every
   button threw. This stub keeps the page alive: the local workspace
   (Customer 360, pipeline, tasks…) keeps working in this browser, cloud
   and sign-in calls return an honest error, and a Retry banner shows.
   When the library loads normally this file changes nothing. */
(function(){
 if(window.supabase&&window.supabase.createClient)return;
 window.__cmsOfflineLib=true;
 function err(){return{data:null,error:{message:"Connection library could not load — cloud and sign-in are paused. Your local workspace in this browser still works. Press Retry when you are back online."}};}
 function chain(){
   var c={};
   ["select","insert","update","delete","upsert","eq","neq","gt","gte","lt","lte","in","is","or","order","limit","range","match","filter","contains","ilike","like","not","textSearch"].forEach(function(m){c[m]=function(){return c;};});
   c.single=function(){return Promise.resolve(err());};
   c.maybeSingle=function(){return Promise.resolve({data:null,error:null});};
   c.then=function(res,rej){return Promise.resolve({data:[],error:err().error}).then(res,rej);};
   c.catch=function(rej){return Promise.resolve({data:[],error:err().error}).catch(rej);};
   return c;
 }
 function client(){
   return{
     auth:{
       getSession:function(){return Promise.resolve({data:{session:null},error:null});},
       getUser:function(){return Promise.resolve({data:{user:null},error:err().error});},
       onAuthStateChange:function(){return{data:{subscription:{unsubscribe:function(){}}}};},
       signInWithPassword:function(){return Promise.resolve(err());},
       signInWithOAuth:function(){return Promise.resolve(err());},
       signUp:function(){return Promise.resolve(err());},
       signOut:function(){return Promise.resolve({error:null});},
       resetPasswordForEmail:function(){return Promise.resolve(err());},
       updateUser:function(){return Promise.resolve(err());},
       mfa:{enroll:function(){return Promise.resolve(err());},challenge:function(){return Promise.resolve(err());},verify:function(){return Promise.resolve(err());},listFactors:function(){return Promise.resolve({data:{totp:[]},error:null});}}
     },
     from:function(){return chain();},
     rpc:function(){return Promise.resolve(err());},
     functions:{invoke:function(){return Promise.resolve(err());}},
     storage:{from:function(){return{upload:function(){return Promise.resolve(err());},download:function(){return Promise.resolve(err());},getPublicUrl:function(){return{data:{publicUrl:""}};},list:function(){return Promise.resolve({data:[],error:null});},remove:function(){return Promise.resolve(err());}};}},
     channel:function(){var ch={on:function(){return ch;},subscribe:function(){return ch;},unsubscribe:function(){}};return ch;},
     removeChannel:function(){}
   };
 }
 window.supabase={createClient:client};
 document.addEventListener("DOMContentLoaded",function(){
   if(document.getElementById("cms32Retry"))return;
   var b=document.createElement("div");b.id="cms32Retry";
   b.style.cssText="position:fixed;left:10px;right:78px;bottom:14px;z-index:100001;max-width:520px;background:#fff8e1;color:#5d4037;border:1px solid #f57f17;border-radius:12px;padding:8px 10px;font:600 12.5px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center";
   b.innerHTML="<span>Connection paused — local workspace still works.</span>";
   var r=document.createElement("button");r.type="button";r.textContent="Retry";
   r.style.cssText="white-space:nowrap;padding:9px 14px;border:0;border-radius:9px;background:#f57f17;color:#fff;font-weight:700;cursor:pointer";
   r.onclick=function(){location.reload();};
   var x=document.createElement("button");x.type="button";x.textContent="×";x.setAttribute("aria-label","Close");
   x.style.cssText="border:0;background:none;font-size:18px;cursor:pointer;color:inherit";
   x.onclick=function(){b.remove();};
   b.appendChild(r);b.appendChild(x);document.body.appendChild(b);
 });
})();
/* Branleash v112 — ONE connected-status source for every page.
   Root cause of the 12 Dec TikTok bug: Integrations/Command Center read the
   real connections (oauth-connect + meta-connect Edge Functions, which read
   channel_connections server-side), while Planner/Campaigns/Social Inbox/
   Reports read only the social_accounts table (manual handle rows, status
   "pending"). A channel connected in Integrations therefore showed
   "Connect" in Planner. Every page now merges BOTH through this file:
   real connection wins, manual row is upgraded, missing row is synthesised
   as connected with the real account name. Tokens never reach the browser. */
(function () {
  var CHANNELS = ["whatsapp","messenger","facebook","instagram","tiktok","youtube","email","linkedin","pinterest","x","threads","snapchat","telegram","sms"];
  function norm(ch) {
    ch = String(ch || "").toLowerCase().trim();
    if (ch === "gmail") return "email";
    if (ch === "twitter") return "x";
    return ch;
  }
  async function callFn(sb, url, key, bizId, fn) {
    try {
      var s = await sb.auth.getSession();
      if (!s.data.session || !bizId) return null;
      var res = await fetch(url + "/functions/v1/" + fn, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.data.session.access_token, "apikey": key },
        body: JSON.stringify({ business_id: bizId, action: "status" })
      });
      if (!res.ok) return null;
      return await res.json().catch(function () { return null; });
    } catch (e) { return null; }
  }
  /* fetch(sb, URL_, KEY_, bizId) -> { channels:{ch:{connected,name,status}}, providers:{p:true}, ok } */
  async function fetchStatus(sb, url, key, bizId) {
    var channels = {}, providers = {}, ok = false;
    function add(c) {
      if (!c || !c.channel) return;
      var ch = norm(c.channel);
      var connected = !c.status || c.status === "connected";
      channels[ch] = { connected: connected, status: c.status || "connected",
        name: c.display_name || c.display_number || c.account_name || "" };
      /* Facebook Page and Messenger share one meta-connect row ("messenger"). */
      if (ch === "messenger" && connected && !channels.facebook)
        channels.facebook = { connected: true, status: "connected", name: channels[ch].name };
      if (ch === "facebook" && connected && !channels.messenger)
        channels.messenger = { connected: true, status: "connected", name: channels[ch].name };
    }
    var jobs = [
      callFn(sb, url, key, bizId, "oauth-connect").then(function (r) {
        if (r) { ok = true; (r.connections || []).forEach(add); }
      }),
      callFn(sb, url, key, bizId, "meta-connect").then(function (r) {
        if (r) { ok = true; (r.connections || []).forEach(add); }
      }),
      callFn(sb, url, key, bizId, "ai-provider-key").then(function (r) {
        if (r) { ok = true; (r.providers || []).forEach(function (p) { if (p && p.provider) providers[p.provider] = true; }); }
      })
    ];
    await Promise.all(jobs);
    return { channels: channels, providers: providers, ok: ok };
  }
  /* Merge real connections into social_accounts rows (Planner/Campaigns/
     Social Inbox/Reports account lists). Real connected status wins over a
     manual "pending" row; a connected channel with no row gets a synthetic
     connected row (id "conn:<channel>", never deleted from the DB). */
  function mergeAccounts(accounts, channels) {
    channels = Object.assign({}, channels || {});
    if (channels.messenger && channels.messenger.connected && !channels.facebook)
      channels.facebook = { connected: true, status: "connected", name: channels.messenger.name || "" };
    if (channels.facebook && channels.facebook.connected && !channels.messenger)
      channels.messenger = { connected: true, status: "connected", name: channels.facebook.name || "" };
    var out = (accounts || []).map(function (a) {
      var copy = Object.assign({}, a);
      copy.platform = norm(copy.platform);
      var real = channels && channels[copy.platform];
      if (real && real.connected) {
        copy.status = "connected";
        if (real.name) copy.account_name = real.name;
        copy._real = true;
      }
      return copy;
    });
    CHANNELS.forEach(function (ch) {
      var real = channels && channels[ch];
      if (real && real.connected && !out.some(function (a) { return a.platform === ch; })) {
        out.push({ id: "conn:" + ch, platform: ch, account_name: real.name || "",
                   status: "connected", _real: true, _synthetic: true });
      }
    });
    return out;
  }
  window.LMConn = { CHANNELS: CHANNELS, norm: norm, fetch: fetchStatus, mergeAccounts: mergeAccounts };
})();
