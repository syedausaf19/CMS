/* CMS v30 — CDN-failure guard. If the Supabase library cannot load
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
   if(document.getElementById("cms30Retry"))return;
   var b=document.createElement("div");b.id="cms30Retry";
   b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:100001;max-width:min(560px,94vw);background:#fff8e1;color:#5d4037;border:1px solid #f57f17;border-radius:12px;padding:12px 16px;font:600 14px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center";
   b.innerHTML="<span>Connection library could not load. Your local workspace in this browser still works; cloud and sign-in are paused.</span>";
   var r=document.createElement("button");r.type="button";r.textContent="Retry";
   r.style.cssText="padding:9px 16px;border:0;border-radius:9px;background:#f57f17;color:#fff;font-weight:700;cursor:pointer";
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
