/* MynaLingua – Familie
   Elternsperre · Kinderprofile · Elternkonto (Firebase) · Abo (RevenueCat) · Familienraum für 2 Spieler
   Aktiv in der Store-App (window.MYNA_STORE). In der Web-Version schützt nur die Elternsperre den Elternbereich.
   Konfiguration (nicht im Repository): window.MYNA_CONFIG = { firebase:{…}, revenuecat:{ios:"appl_…",android:"goog_…"}, peer:{host,port,path,secure}, web:"https://mynalingua.com" } */
(async function(){
  await (window.I18N&&I18N.ready); const T=s=>window.I18N?I18N.t(s):s, LANG=(window.I18N&&I18N.lang)||"de";
  if(!window.MYNA_CONFIG){ try{ const r=await fetch("myna-config.json",{cache:"no-cache"}); if(r.ok) window.MYNA_CONFIG=await r.json(); }catch(e){} }
  /* Firebase-Projekt «MynaLingua» (mynalingua-eeba3) als Standard; apiKey/appId kommen aus den Secrets */
  if(window.MYNA_CONFIG&&window.MYNA_CONFIG.firebase) window.MYNA_CONFIG.firebase=Object.assign({projectId:"mynalingua-eeba3",authDomain:"mynalingua-eeba3.firebaseapp.com",storageBucket:"mynalingua-eeba3.firebasestorage.app",messagingSenderId:"466179707588"},window.MYNA_CONFIG.firebase);
  const STORE=!!window.MYNA_STORE, CFG=window.MYNA_CONFIG||{}, WEB=(CFG.web||"https://mynalingua.com").replace(/\/$/,"");
  const CAP=window.Capacitor, NATIVE=!!(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform()), PLATFORM=NATIVE?CAP.getPlatform():"web";
  const plug=n=>NATIVE&&CAP.Plugins?CAP.Plugins[n]:null;
  const LS={ get(k,d){ try{ const v=localStorage.getItem("luno."+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem("luno."+k,JSON.stringify(v)); }catch(e){} }, del(k){ try{ localStorage.removeItem("luno."+k); }catch(e){} } };
  const $=s=>document.querySelector(s), esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), rid=n=>{ const a=new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join(""); };

  /* ---------- Aussehen ---------- */
  const css=document.createElement("style"); css.textContent=`
  .myna-ov{position:fixed;inset:0;z-index:9000;background:#0b1640e6;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px 14px 24px;font:700 1rem Nunito,system-ui,sans-serif;color:#2a2160;-webkit-user-select:none;user-select:none}
  .myna-box{position:relative;background:#fffdf5;border-radius:26px;padding:18px 18px 20px;width:100%;max-width:560px;margin:auto 0;box-shadow:0 10px 40px #0006}
  .myna-box h2{margin:0 44px 6px 0;font:900 1.5rem Nunito,sans-serif}.myna-box h3{margin:18px 0 6px;font:900 1.1rem Nunito,sans-serif}
  .myna-box p,.myna-box .hint{margin:4px 0;font-size:.92rem;font-weight:600;color:#4a4380}.myna-box .hint{font-size:.82rem;opacity:.85}
  .myna-x{position:absolute;top:10px;right:10px;width:46px;height:46px;border-radius:50%;border:0;background:#ff4d6d;color:#fff;font:900 1.4rem sans-serif}
  .myna-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:16px;padding:12px 16px;margin:4px 4px 4px 0;font:900 1.02rem Nunito,sans-serif;background:#5ee6c4;color:#2a2160;min-height:48px}
  .myna-btn.ghost{background:#efeaff}.myna-btn.warn{background:#ffe0e6;color:#b0002a}.myna-btn.gold{background:#ffd36e}.myna-btn.dark{background:#111;color:#fff}.myna-btn:disabled{opacity:.5}
  .myna-box input,.myna-box select{width:100%;font:700 1.05rem Nunito,sans-serif;padding:12px;border-radius:14px;border:3px solid #e6e1ff;margin:4px 0;background:#fff;color:#2a2160;-webkit-user-select:text;user-select:text}
  .myna-q{font:900 1.6rem Nunito,sans-serif;text-align:center;margin:10px 0;color:#2a2160}.myna-ans{font:900 2rem Nunito,sans-serif;text-align:center;letter-spacing:6px;min-height:2.6rem;border-bottom:4px solid #e6e1ff;margin:0 auto 10px;max-width:220px}
  .myna-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:300px;margin:0 auto}.myna-pad button{font:900 1.5rem Nunito,sans-serif;border:0;border-radius:16px;padding:14px 0;background:#efeaff;color:#2a2160}
  .myna-pad button.ok{background:#5ee6c4}.myna-err{color:#d7263d;text-align:center;min-height:1.3em;font-weight:800}
  .myna-kids{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:12px 0}.myna-kid{border:4px solid #e6e1ff;background:#fff;border-radius:24px;width:130px;padding:12px 8px;text-align:center;font:900 1.1rem Nunito,sans-serif;color:#2a2160}
  .myna-kid .av{font-size:3.4rem;line-height:1.1;display:block}.myna-kid.on{border-color:#5ee6c4;background:#f0fffa}
  .myna-avs{display:flex;flex-wrap:wrap;gap:6px}.myna-avs button{font-size:2rem;border:3px solid transparent;background:#efeaff;border-radius:14px;width:54px;height:54px}.myna-avs button.on{border-color:#5ee6c4;background:#fff}
  .myna-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.myna-card{border:3px solid #e6e1ff;border-radius:18px;padding:10px 12px;margin:6px 0;background:#fff}
  .myna-plan{border:4px solid #e6e1ff;border-radius:20px;padding:12px;margin:8px 0;background:#fff;text-align:left;width:100%;font:800 1rem Nunito,sans-serif;color:#2a2160}.myna-plan.best{border-color:#ffd36e;background:#fffbea}
  .myna-plan b{font-size:1.2rem}.myna-plan .pr{float:right;font:900 1.3rem Nunito,sans-serif}.myna-small{font-size:.78rem;font-weight:600;color:#5b5490;line-height:1.35}
  .myna-small a{color:#3d2fd0}.myna-code{font:900 2.2rem monospace;letter-spacing:6px;text-align:center;background:#efeaff;border-radius:16px;padding:8px}
  .myna-tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.myna-tiers.one{grid-template-columns:minmax(0,320px);justify-content:center}@media(max-width:520px){.myna-tiers{grid-template-columns:1fr}}
  .myna-tier{border:4px solid #e6e1ff;border-radius:20px;padding:10px 8px;background:#fff;text-align:center;display:flex;flex-direction:column;gap:4px;align-items:center;font-size:.92rem}
  .myna-tier b{font:900 1.15rem Nunito,sans-serif}.myna-tier.best{border-color:#ffd36e;background:#fffbea}.myna-tier.on{border-color:#5ee6c4;background:#f0fffa}.myna-tier .kids{font-size:1.2rem;letter-spacing:-2px;min-height:1.5em}
  .myna-tier .pr{font:900 1.25rem Nunito,sans-serif}.myna-tier .pr small{display:block;font-size:.75rem;opacity:.7}.myna-tier .myna-btn{width:100%;margin:4px 0 0}
  .game .myna-lock,.choice .myna-lock{position:absolute;top:6px;right:8px;font-size:1.1rem}.game,.choice{position:relative}`;
  document.head.append(css);
  function overlay(html,{close=true,onClose}={}){ const d=document.createElement("div"); d.className="myna-ov"; d.innerHTML=`<div class="myna-box">${close?'<button class="myna-x" aria-label="'+esc(T("Schliessen"))+'">✕</button>':""}${html}</div>`;
    document.body.append(d); const shut=()=>{ d.remove(); onClose&&onClose(); }; if(close) d.querySelector(".myna-x").onclick=shut; d.shut=shut; return d; }

  /* ---------- 1. Elternsperre: Aufgabe, die ein Kind (6–8) nicht lösen kann ---------- */
  const NUM={de:["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun"],en:["zero","one","two","three","four","five","six","seven","eight","nine"]};
  function gateTask(){ if(Math.random()<.5){ const a=rnd(12,19), b=rnd(3,9); return {q:`${a} × ${b} = ?`, a:String(a*b)}; }
    const n=rnd(3,9)*100+rnd(10,99), ws=String(n).split("").map(d=>NUM[LANG==="de"?"de":"en"][+d]).join(" – "); return {q:T("Tippe diese Zahl:")+"<br><span style='font-size:1.2rem'>"+ws+"</span>", a:String(n)}; }
  let gateOpen=false;
  function gate(){ if(gateOpen) return Promise.resolve(false); gateOpen=true;
    return new Promise(res=>{ let task=gateTask(), ans="", tries=0;
      const d=overlay(`<h2>🔒 ${T("Nur für Eltern")}</h2><p>${T("Bitte löse die Aufgabe, um weiterzumachen.")}</p><div class="myna-q"></div><div class="myna-ans"></div><div class="myna-err"></div>
        <div class="myna-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join("")}<button data-n="del">⌫</button><button data-n="0">0</button><button data-n="ok" class="ok">OK</button></div>`,{onClose:()=>{ gateOpen=false; res(false); }});
      const q=d.querySelector(".myna-q"), a=d.querySelector(".myna-ans"), er=d.querySelector(".myna-err"); const show=()=>{ q.innerHTML=task.q; a.textContent=ans; }; show();
      d.querySelector(".myna-pad").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const n=b.dataset.n;
        if(n==="del") ans=ans.slice(0,-1); else if(n==="ok"){ if(ans===task.a){ gateOpen=false; d.remove(); res(true); return; } tries++; er.textContent=T("Leider falsch."); ans=""; task=gateTask(); if(tries>=3){ gateOpen=false; d.remove(); res(false); return; } }
        else if(ans.length<6) ans+=n; show(); }; }); }

  /* ---------- 2. Kinderprofile (bis 4, nur Name + Avatar) ---------- */
  const AVATARS=["🦊","🐼","🦁","🐸","🐵","🐧","🦄","🐯","🐰","🐶","🐱","🐢"];
  /* EIN Abo «MynaLingua Familie»: 1 Abo = 2 Kinder (2 Kinderprofile, 2 Geräte gleichzeitig) – Grenzen in config/spiel.json → abo */
  const L=(de,en)=>LANG==="en"?en:de;
  const ABO=Object.assign({entitlement:"premium",ohneAbo:{kinder:2,geraete:2},geraetAktivMinuten:3,geraetVergessenTage:30,stufen:[
      {id:"familie",name:"MynaLingua Familie",nameEn:"MynaLingua Family",kinder:2,geraete:2,preisMonat:10,preisJahr:60,produkte:["mynalingua_family_monthly","mynalingua_family_yearly"]}]},((window.MYNA_GAME||{}).abo)||{});
  ABO.stufen=ABO.stufen.slice(0,1);
  /* RevenueCat kann die Grenzen über die Metadaten des Angebots überschreiben: {"stufen":{"familie":{"kinder":2,"geraete":2}}} */
  function applyMeta(m){ const st=m&&m.stufen; if(!st||typeof st!=="object") return; ABO.stufen.forEach(s=>{ const o=st[s.id]; if(o){ ["kinder","geraete","preisMonat","preisJahr"].forEach(k=>{ if(+o[k]>0) s[k]=+o[k]; }); } }); LS.set("abo.meta",m); }
  applyMeta(LS.get("abo.meta",null));
  const tierName=s=>s?L(s.name,s.nameEn||s.name):"";
  /* Produkt-ID ohne Basis-Abo: «mynalingua_family_monthly:monthly» (Android) → «mynalingua_family_monthly» (wie iOS) */
  const baseId=id=>String(id||"").split(":")[0].trim();
  const periodOf=(id,pkg)=>{ const b=baseId(id), t=pkg&&(pkg.packageType||""), pi=pkg&&(pkg.identifier||""); if(pi==="$rc_annual"||t==="ANNUAL") return "y"; if(pi==="$rc_monthly"||t==="MONTHLY") return "m"; return /year|annual/i.test(b)?"y":/month/i.test(b)?"m":null; };
  const tierOfProd=id=>{ const b=baseId(id); return b&&ABO.stufen[0].produkte.includes(b)?ABO.stufen[0]:null; };
  const hasSub=()=>{ if(!STORE) return true; const p=LS.get("premium",null); return !!(p&&p.until>Date.now()); };
  function curTier(){ if(!STORE||!hasSub()) return null; return ABO.stufen[0]; }
  function limits(){ const t=curTier()||(STORE?null:ABO.stufen[0]); return t?{kinder:t.kinder,geraete:t.geraete}:{kinder:ABO.ohneAbo.kinder,geraete:ABO.ohneAbo.geraete}; }
  const maxK=()=>limits().kinder;
  /* «Euer Konto gilt für 2 Kinder. Für ein weiteres Kind bitte ein weiteres Konto anlegen und mit eurem Konto verbinden.» */
  function limitText(){ const n=limits().kinder; return L(`Euer Konto gilt für ${n} Kinder. Für ein weiteres Kind bitte ein weiteres Konto anlegen und mit eurem Konto verbinden.`,`Your account covers ${n} children. For another child, please create another account and connect it with yours.`); }
  let profiles=LS.get("profiles",null);
  if(!Array.isArray(profiles)||!profiles.length){ const c=LS.get("cfg",{}); profiles=[{id:"",kid:"k_"+rid(10),name:(c&&c.name)||"",avatar:"🦊"}]; LS.set("profiles",profiles); }
  profiles.forEach(p=>{ if(!p.kid) p.kid="k_"+rid(10); }); LS.set("profiles",profiles);
  const activeId=LS.get("profile",""); const active=()=>profiles.find(p=>p.id===activeId)||profiles[0];
  function switchTo(id){ LS.set("profile",id); try{ sessionStorage.setItem("myna.picked","1"); }catch(e){} location.reload(); }
  function pill(){ const p=active(), b=$("#kid-pill"); if(!b||!STORE) return; b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue=(p.avatar||"🦊")+" ":b.prepend((p.avatar||"🦊")+" "); const n=$("#kid-name"); if(n) n.textContent=p.name||T("Kind"); }
  function pickKid(){ return new Promise(res=>{ const d=overlay(`<h2>${T("Wer spielt?")}</h2><div class="myna-kids">${profiles.map(p=>`<button class="myna-kid${p.id===active().id?" on":""}" data-id="${esc(p.id)}"><span class="av">${esc(p.avatar)}</span>${esc(p.name||T("Kind"))}</button>`).join("")}</div>
      <p class="hint" style="text-align:center">${T("Profile verwalten: Eltern-Knopf oben rechts.")}</p>`,{onClose:()=>res(null)});
      d.querySelectorAll(".myna-kid").forEach(b=>b.onclick=()=>{ const id=b.dataset.id; d.remove(); if(id!==active().id) switchTo(id); res(id); }); }); }
  function progressKeys(p){ const out={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf("luno.")) continue; const r=k.slice(5);
      if(p.id){ if(r.indexOf(p.id+".")===0) out[r.slice(p.id.length+1)]=localStorage.getItem(k); }
      else if(/^(rg\.(taler|cars|castle|level|spoken|figur)|stars$|bank$|lern\.)/.test(r)) out[r]=localStorage.getItem(k); } return out; }
  function applyProgress(p,prog){ for(const k in prog){ if(!/^(rg\.|stars$|bank$|lern\.)/.test(k)||/^rg\.(mic|dog)$/.test(k)) continue; try{ localStorage.setItem("luno."+(p.id?p.id+".":"")+k,prog[k]); }catch(e){} } }

  /* ---------- 3. Elternkonto (Firebase: Anmelden, Fortschritt synchronisieren, Familien-Code, Konto löschen) ---------- */
  const FB={ok:false,user:null};
  async function fbInit(){ if(FB.ok||!CFG.firebase) return FB.ok; try{
      if(!window.MynaFB) await new Promise((r,j)=>{ const s=document.createElement("script"); s.src="vendor/firebase.js"; s.onload=r; s.onerror=j; document.head.append(s); });
      window.MynaFB.init(CFG.firebase); FB.ok=true; window.MynaFB.onUser(u=>{ FB.user=u; FB.pending=onUser(u).catch(e=>console.warn(e)); }); }catch(e){ console.warn("Firebase",e); } return FB.ok; }
  const fam=()=>LS.get("fam.uid",null);
  async function onUser(u){ if(!u) return; if(!u.isAnonymous){ LS.set("fam.uid",u.uid); LS.set("fam.email",u.email||""); await ensureFamily(u.uid); rcLogin(u.uid); } else await famAbo(); await pullKids(); devStart(); }
  async function ensureFamily(uid){ const F=window.MynaFB; let f=await F.get(`families/${uid}`); if(!f){ f={created:Date.now(),room:rid(24),familyCode:null}; await F.set(`families/${uid}`,f); }
    LS.set("fam.room",f.room); if(!f.familyCode) await newCode(uid,f); else LS.set("fam.code",f.familyCode); }
  async function newCode(uid,f){ const F=window.MynaFB; f=f||await F.get(`families/${uid}`); if(f&&f.familyCode) await F.del(`codes/${f.familyCode}`).catch(()=>{});
    for(let i=0;i<8;i++){ const c=String(rnd(100000,999999)); if(await F.get(`codes/${c}`).catch(()=>null)) continue; await F.set(`codes/${c}`,{uid,room:f.room,at:Date.now()}); await F.merge(`families/${uid}`,{familyCode:c}); LS.set("fam.code",c); return c; } throw new Error("code"); }
  let pushT=null; function schedulePush(){ if(!fam()||!FB.user) return; clearTimeout(pushT); pushT=setTimeout(pushKids,4000); }
  async function pushKids(){ const uid=fam(); if(!uid||!FB.user) return; const F=window.MynaFB, now=Date.now(); try{
      for(const p of profiles) await F.set(`families/${uid}/kids/${p.kid}`,{name:p.name||"",avatar:p.avatar||"🦊",lang:p.lang||"de",progress:progressKeys(p),updated:p.updated||now});
      LS.set("fam.synced",now); }catch(e){ console.warn("sync",e); } friendsPushKids(); }
  async function pullKids(){ const uid=fam(); if(!uid) return; const F=window.MynaFB; let list; try{ list=await F.list(`families/${uid}/kids`); }catch(e){ return; }
    let changed=false;
    /* neues Gerät: unberührtes Start-Profil übernimmt das erste Kind der Familie */
    if(list.length&&profiles.length===1&&!profiles[0].name&&!profiles[0].updated&&!list.some(r=>r.id===profiles[0].kid)){ const own=Object.keys(progressKeys(profiles[0])).length; if(!own){ profiles[0].kid=list[0].id; changed=true; } }
    for(const r of list){ let p=profiles.find(x=>x.kid===r.id);
      if(!p){ if(profiles.length>=maxK()) continue; p={id:profiles.length?"p"+rid(5):"",kid:r.id,name:r.name,avatar:r.avatar,lang:r.lang||"de",updated:0}; profiles.push(p); changed=true; }
      if((r.updated||0)>(p.updated||0)){ p.name=r.name; p.avatar=r.avatar; if(r.lang) p.lang=r.lang; p.updated=r.updated; applyProgress(p,r.progress||{}); changed=true; } }
    LS.set("profiles",profiles); if(changed&&!LS.get("fam.reloaded",false)){ LS.set("fam.reloaded",true); location.reload(); return; } LS.set("fam.reloaded",false); pushKids(); }
  addEventListener("myna-progress",()=>{ const p=active(); p.updated=Date.now(); LS.set("profiles",profiles); schedulePush(); });
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) pushKids(); });
  async function joinWithCode(code){ const F=window.MynaFB; await F.anon(); const c=await F.get(`codes/${code}`); if(!c) throw new Error(T("Dieser Familien-Code stimmt nicht."));
    await F.set(`families/${c.uid}/members/${F.uid()}`,{code,at:Date.now()});
    /* Der Familien-Code zählt mit zur Gerätegrenze der Abo-Stufe */
    const f=await F.get(`families/${c.uid}`).catch(()=>null), a=f&&f.abo, t=a&&ABO.stufen[0], lim=(t||ABO.ohneAbo).geraete, now=Date.now();
    const devs=(await F.list(`families/${c.uid}/devices`).catch(()=>[])).filter(x=>x.id!==DEV&&!x.removed&&(x.seen||x.first)&&now-Math.max(x.seen||0,x.first||0)<ABO.geraetVergessenTage*864e5);
    if(devs.length>=lim){ await F.del(`families/${c.uid}/members/${F.uid()}`).catch(()=>{});
      throw new Error(L(`Euer Konto gilt für ${lim} Geräte – es sind schon ${devs.length} verbunden. Ein Gerät im Elternbereich des ersten Geräts entfernen. Für ein weiteres Kind bitte ein weiteres Konto anlegen und mit eurem Konto verbinden.`,`Your account covers ${lim} devices – ${devs.length} are already connected. Remove a device in the parents' area of the first device. For another child, please create another account and connect it with yours.`)); }
    LS.set("fam.uid",c.uid); LS.set("fam.room",c.room); LS.set("fam.joined",true); await famAbo(); await pullKids(); devStart(); }
  async function deleteAccount(){ const F=window.MynaFB, uid=fam(); if(!uid) return;
    const kids=await F.list(`families/${uid}/kids`).catch(()=>[]); for(const k of kids) await F.del(`families/${uid}/kids/${k.id}`);
    const mem=await F.list(`families/${uid}/members`).catch(()=>[]); for(const m of mem) await F.del(`families/${uid}/members/${m.id}`);
    const dvs=await F.list(`families/${uid}/devices`).catch(()=>[]); for(const x of dvs) await F.del(`families/${uid}/devices/${x.id}`).catch(()=>{});
    const f=await F.get(`families/${uid}`).catch(()=>null); if(f&&f.familyCode) await F.del(`codes/${f.familyCode}`).catch(()=>{}); await F.del(`families/${uid}`);
    await rcLogout(); await F.deleteUser(); ["fam.uid","fam.room","fam.code","fam.email","fam.joined","fam.synced","premium"].forEach(LS.del); }

  /* ---------- 4. Abo (RevenueCat: Apple + Google, verknüpft mit dem Elternkonto) ---------- */
  const ENT=ABO.entitlement||"premium"; let rcReady=false;
  const GR=((window.MYNA_GAME||{}).gratis)||{}, FREE=[GR.spiel||"ryan"], TRIAL_GAMES={}; /* gratis: Stufe 0 + erste 2 Themenpakete in einem Spiel (config/spiel.json) */
  const premium=()=>hasSub()&&!(STORE&&devBlocked);
  /* höchste aktive Stufe aus RevenueCat (Produkt-Kennung → Stufe; Entitlement «premium» ohne Produkt = Familie) */
  function setPremium(info){ if(LS.get("fam.joined",false)&&fam()) return; /* verbundenes Gerät: Stufe kommt vom Elternkonto (families/<uid>.abo) */
    /* Premium IMMER zuerst über das Entitlement «premium» – die Produkt-ID dient nur der Anzeige Monat/Jahr.
       Android liefert «abo-id:basisabo-id» (z. B. mynalingua_family_monthly:monthly), iOS nur «mynalingua_family_monthly». */
    const act=(info&&info.entitlements&&info.entitlements.active)||{}; let best=null,exp=null,prod=null;
    const e0=act[ENT]; if(e0&&e0.isActive!==false){ best=ABO.stufen[0]; exp=e0.expirationDate||null; prod=baseId(e0.productIdentifier)||null; }
    else for(const k in act){ const e=act[k]||{}; const t=tierOfProd(e.productIdentifier)||ABO.stufen.find(s=>s.id===k);
      if(t&&!best){ best=t; exp=e.expirationDate||null; prod=baseId(e.productIdentifier)||null; } }
    LS.set("premium",best?{until:Date.now()+3*864e5,exp,stufe:best.id,prod}:null); publishAbo(); markLocks(); devBeat(); }
  async function publishAbo(){ const uid=fam(); if(!uid||LS.get("fam.joined",false)||!FB.ok||!FB.user||FB.user.isAnonymous) return; const p=LS.get("premium",null);
    try{ await window.MynaFB.merge(`families/${uid}`,{abo:p?{stufe:p.stufe,until:p.until,exp:p.exp||null}:null}); }catch(e){} }
  async function famAbo(){ const uid=fam(); if(!uid||!LS.get("fam.joined",false)) return; let f=null; try{ f=await window.MynaFB.get(`families/${uid}`); }catch(e){ return; }
    const a=f&&f.abo; let until=a?Math.max(+a.until||0,a.exp?Date.parse(a.exp)+864e5:0):0;
    LS.set("premium",a&&until>Date.now()?{until,exp:a.exp||null,stufe:a.stufe}:null); markLocks(); }

  /* ---------- Gerätegrenze: höchstens 2 / 4 / 6 Geräte gleichzeitig (families/<uid>/devices/<gerät>) ---------- */
  const DEV=(()=>{ let d=LS.get("devid",null); if(!d){ d="d_"+rid(12); LS.set("devid",d); } return d; })();
  const devName=()=>{ const u=navigator.userAgent||""; return (/iPad|Macintosh.*Mobile/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?"iPad":/iPhone/.test(u)?"iPhone":/Android/.test(u)?(/Mobile/.test(u)?"Android-Handy":"Android-Tablet"):"Browser")+" · "+DEV.slice(2,6); };
  let devBlocked=false, devSince=Date.now(), devTimer=null, devWarned=false;
  const devActive=(x,now)=>x&&!x.removed&&!x.blocked&&x.seen&&now-x.seen<ABO.geraetAktivMinuten*6e4;
  async function devBeat(off){ const uid=fam(); if(!STORE||!uid||!FB.ok||!FB.user) return; const F=window.MynaFB, now=Date.now();
    let list=[]; try{ list=await F.list(`families/${uid}/devices`); }catch(e){ return; }
    const mine=list.find(x=>x.id===DEV);
    if(mine&&mine.removed){ /* Eltern haben dieses Gerät entfernt */ await F.del(`families/${uid}/devices/${DEV}`).catch(()=>{});
      if(LS.get("fam.joined",false)){ ["fam.uid","fam.room","fam.joined","premium"].forEach(LS.del); } else { await rcLogout(); await F.signOut().catch(()=>{}); ["fam.uid","fam.room","fam.code","fam.email","premium"].forEach(LS.del); }
      devBlocked=false; markLocks(); toast(T("Dieses Gerät wurde von den Eltern aus dem Familienraum entfernt.")); return; }
    const forget=ABO.geraetVergessenTage*864e5; if(!LS.get("fam.joined",false)) list.filter(x=>x.id!==DEV&&(!x.seen||now-x.seen>forget)&&!x.removed).forEach(x=>F.del(`families/${uid}/devices/${x.id}`).catch(()=>{}));
    const ahead=list.filter(x=>x.id!==DEV&&devActive(x,now)&&(x.since||0)<=devSince).length, was=devBlocked;
    devBlocked=!off&&hasSub()&&ahead>=limits().geraete;
    try{ await F.set(`families/${uid}/devices/${DEV}`,{name:(mine&&mine.name)||devName(),plat:PLATFORM,seen:off?0:now,since:devSince,blocked:devBlocked,first:(mine&&mine.first)||now}); }catch(e){}
    if(devBlocked!==was) markLocks(); if(devBlocked&&!was&&!devWarned){ devWarned=true; askParents("dev"); } if(!devBlocked) devWarned=false; }
  function devStart(){ if(!STORE) return; clearInterval(devTimer); devTimer=setInterval(()=>{ if(!document.hidden) devBeat(); },60000); devBeat(); }
  document.addEventListener("visibilitychange",()=>{ if(!STORE) return; if(document.hidden) devBeat(true); else { devSince=Date.now(); devBeat(); } });
  addEventListener("pagehide",()=>{ if(STORE) devBeat(true); });
  async function rcInit(){ const P=plug("Purchases"); if(rcReady||!P||!CFG.revenuecat) return !!rcReady; try{ const key=PLATFORM==="ios"?CFG.revenuecat.ios:CFG.revenuecat.android;
      await P.configure({apiKey:key,appUserID:fam()&&!LS.get("fam.joined",false)?fam():null}); rcReady=true; const r=await P.getCustomerInfo(); setPremium(r.customerInfo); }catch(e){ console.warn("RevenueCat",e); } return rcReady; }
  async function rcLogin(uid){ const P=plug("Purchases"); if(!P||!(await rcInit())) return; try{ const r=await P.logIn({appUserID:uid}); setPremium(r.customerInfo); }catch(e){} }
  async function rcLogout(){ const P=plug("Purchases"); if(!P||!rcReady) return; try{ await P.logOut(); }catch(e){} }
  /* Kaufseite (hinter der Elternsperre): EIN Abo «MynaLingua Familie», Monat/Jahr umschaltbar */
  async function paywall(){ await rcInit(); const P=plug("Purchases"); const pk={}, T0=ABO.stufen[0];
    if(P&&rcReady){ try{ const ci=await P.getCustomerInfo(); setPremium(ci.customerInfo); }catch(e){} }
    if(P&&rcReady){ try{ const o=await P.getOfferings(); const cur=o&&o.current; if(cur&&cur.metadata) applyMeta(cur.metadata);
        (cur&&cur.availablePackages||[]).forEach(p=>{ const id=baseId(p.product&&p.product.identifier); const per=periodOf(id,p); if(per&&(!id||T0.produkte.includes(id))&&!pk[per]) pk[per]=p; }); }catch(e){} }
    const now=curTier(), curProd=baseId((LS.get("premium",null)||{}).prod), curPer=periodOf(curProd);
    const store=PLATFORM==="ios"?"Apple":PLATFORM==="android"?"Google Play":"App Store / Google Play";
    const chf=n=>"CHF "+(+n).toFixed(2), price=per=>{ const p=pk[per]; return p&&p.product&&p.product.priceString||chf(per==="y"?T0.preisJahr:T0.preisMonat); };
    let per=curPer==="m"?"m":"y";
    const d=overlay(`<h2>⭐ ${esc(tierName(T0))}</h2><p>${T("Alle Spiele, alle Wörter, Block-Welt mit Autohaus und Spielen zusammen.")}</p>
      <div class="myna-card">🧒🧒 <b>${esc(L("Für 2 Kinder: 2 Kinderprofile, 2 Geräte gleichzeitig.","For 2 children: 2 child profiles, 2 devices at once."))}</b><br><span class="hint">${esc(L("Für ein weiteres Kind: weiteres Konto anlegen und als Freundes-Familie verbinden.","For another child: create another account and connect it as a friend family."))}</span></div>
      ${now?`<div class="myna-card">✅ ${esc(L("Aktiv: ","Active: ")+tierName(T0)+(curPer?" · "+(curPer==="y"?T("Jährlich"):T("Monatlich")):""))}</div>`:""}
      <div class="myna-row myna-per"><button class="myna-btn" data-per="y">${T("Jährlich")} <small>−50 %</small></button><button class="myna-btn ghost" data-per="m">${T("Monatlich")}</button></div>
      <div class="myna-tiers one"></div><div class="myna-err"></div>
      <p class="myna-small">${T("Nach 7 Tagen gratis wird das Abo automatisch verlängert (monatlich bzw. jährlich) und über dein Konto bei")} ${store} ${T("abgerechnet, wenn du es nicht mindestens 24 Stunden vor Ablauf kündigst. Kündigen und verwalten kannst du es jederzeit in den Einstellungen von")} ${store}. ${T("Das Abo gilt für das Elternkonto (keine Familienfreigabe).")}</p>
      <p class="myna-small"><a href="#" data-l="privacy">${T("Datenschutz")}</a> · <a href="#" data-l="terms">${T("Nutzungsbedingungen")}</a></p>
      <div class="myna-row"><button class="myna-btn ghost" data-r="1">${T("Käufe wiederherstellen")}</button>${now?`<button class="myna-btn ghost" data-manage="1">${T("Abo verwalten / kündigen")}</button>`:""}${LS.get("fam.uid",null)?"":`<button class="myna-btn ghost" data-acc="1">🔑 ${T("Schon ein Abo? Mit Elternkonto anmelden")}</button>`}</div>`);
    const box=d.querySelector(".myna-tiers"), er=d.querySelector(".myna-err");
    const draw=()=>{ d.querySelectorAll("[data-per]").forEach(b=>b.classList.toggle("ghost",b.dataset.per!==per)); const on=now&&curPer===per;
      box.innerHTML=`<div class="myna-tier best${on?" on":""}"><b>${esc(tierName(T0))}</b><div class="kids">🧒🧒</div><div>${esc(L("2 Kinder · 2 Geräte gleichzeitig","2 children · 2 devices at once"))}</div>
        <div class="pr">${esc(price(per))}<small>${per==="y"?T("pro Jahr"):T("pro Monat")}</small></div>${per==="y"?`<div class="hint">${esc(L("nur CHF 5 pro Monat","only CHF 5 per month"))}</div>`:""}
        ${on?`<button class="myna-btn" disabled>✓ ${T("Aktuelles Abo")}</button>`:`<button class="myna-btn gold" data-buy="1">${now?T("Wechseln"):T("7 Tage gratis")}</button>`}</div>`;
      const bb=box.querySelector("[data-buy]"); if(bb) bb.onclick=buy; };
    async function buy(){ er.textContent=""; const p=pk[per]; if(!P||!p){ er.textContent=T("Kaufen geht nur in der App aus dem App Store oder Google Play."); return; }
      const arg={aPackage:p}; if(PLATFORM==="android"&&curProd&&now) arg.googleProductChangeInfo={oldProductIdentifier:curProd,prorationMode:1};
      try{ const r=await P.purchasePackage(arg); setPremium(r.customerInfo); if(premium()){ d.remove(); toast("🎉 "+T("Danke! Alle Spiele sind jetzt offen.")); } }
      catch(e){ if(!(e&&(e.userCancelled||/cancel/i.test(e.message||"")))) er.textContent=T("Der Kauf hat nicht geklappt. Bitte später nochmal versuchen."); } }
    d.querySelectorAll("[data-per]").forEach(b=>b.onclick=()=>{ per=b.dataset.per; draw(); }); draw();
    const ac=d.querySelector("[data-acc]"); if(ac) ac.onclick=()=>{ d.remove(); parentsArea(); };
    const mg=d.querySelector("[data-manage]"); if(mg) mg.onclick=manageSub;
    d.querySelectorAll("[data-l]").forEach(a=>a.onclick=e=>{ e.preventDefault(); openLink(a.dataset.l); });
    d.querySelector("[data-r]").onclick=async()=>{ if(!P||!(await rcInit())){ er.textContent=T("Wiederherstellen geht nur in der App."); return; } try{ const r=await P.restorePurchases(); setPremium(r.customerInfo); er.textContent=premium()?"✅ "+T("Abo gefunden – alles ist offen."):T("Kein aktives Abo gefunden."); }catch(e){ er.textContent=T("Wiederherstellen hat nicht geklappt."); } }; }
  function markLocks(){ if(!STORE) return; const free=premium(); document.querySelectorAll("[data-game]").forEach(b=>{ const g=b.dataset.game; let l=b.querySelector(".myna-lock"); const lock=!free&&!FREE.includes(g)&&!(TRIAL_GAMES[g]&&LS.get("trial."+g,0)<TRIAL_GAMES[g]);
      if(lock&&!l){ l=document.createElement("span"); l.className="myna-lock"; l.textContent="🔒"; b.append(l); } if(!lock&&l) l.remove(); }); }
  async function askParents(kind){ const dev=kind==="dev"||devBlocked;
    const d=overlay(`<div style="text-align:center"><div style="font-size:4rem">${dev?"📱":"🔒"}</div><h2 style="margin:0">${T("Frag deine Eltern")}</h2><p>${dev?T("Auf den anderen Geräten der Familie wird gerade gespielt."):T("Weiter lernen mit allen Wörtern und allen Spielen: Mama oder Papa können MynaLingua Familie freischalten.")}</p><button class="myna-btn gold" data-go="1">👨‍👩‍👧 ${T("Für Eltern")}</button></div>`);
    d.querySelector("[data-go]").onclick=async()=>{ d.remove(); if(!(await gate())) return; if(dev) devHint(); else paywall(); }; }
  /* hinter der Elternsperre: Hinweis Gerätegrenze */
  function devHint(){ const n=limits().geraete;
    const d=overlay(`<h2>📱 ${T("Zu viele Geräte gleichzeitig")}</h2><div class="myna-card">${esc(limitText())}</div>
      <p>${esc(L(`Gleichzeitig dürfen ${n} Geräte spielen. Sobald auf einem anderen Gerät die App geschlossen wird, geht es hier weiter.`,`${n} devices may play at the same time. As soon as the app is closed on another device, this one can continue.`))}</p>
      <div class="myna-row"><button class="myna-btn gold" data-fr="1">👫 ${T("Freundes-Familien")}</button><button class="myna-btn ghost" data-again="1">🔄 ${T("Nochmal prüfen")}</button></div>`);
    d.querySelector("[data-fr]").onclick=()=>{ d.remove(); parentsArea(); };
    d.querySelector("[data-again]").onclick=async()=>{ devSince=Date.now()-1; await devBeat(); d.remove(); toast(devBlocked?T("Es spielen noch andere Geräte."):"✅ "+T("Los geht's!")); }; }

  /* ---------- 5. Familienraum: 2 Spieler nur in der eigenen Familie ---------- */
  const roomId=()=>{ const r=LS.get("fam.room",null); return r?"myna-"+r:null; };
  async function probeHost(id){ if(!window.Peer){ const ok=await (window.__rgP||Promise.resolve(false)); if(!ok&&!window.Peer){ await new Promise(r=>{ const s=document.createElement("script"); s.src="vendor/peerjs.min.js"; s.onload=r; s.onerror=r; document.head.append(s); }); } }
    if(!window.Peer) return "error";
    return new Promise(res=>{ let done=false; const fin=v=>{ if(done) return; done=true; try{ pr.destroy(); }catch(e){} res(v); };
      let pr; try{ pr=new Peer(undefined,Object.assign({debug:0},CFG.peer||window.LUNO_PEER||{})); }catch(e){ return res("error"); }
      pr.on("open",()=>{ const c=pr.connect(id,{reliable:true}); c.on("open",()=>fin("client")); }); pr.on("error",e=>{ if(e&&e.type==="peer-unavailable") fin("host"); });
      setTimeout(()=>fin("host"),5000); }); }
  async function beforeBlockWorld(){ window.MYNA_SOLO=false; window.LUNO_PLAYER=1; window.MYNA_ROOM=null;
    const id=roomId(); if(CFG.peer) window.LUNO_PEER=CFG.peer;
    const choice=FR.pendingRoom?"duo":await new Promise(res=>{ const d=overlay(`<h2>🧱 ${T("Block-Welt")}</h2><div class="myna-kids"><button class="myna-kid" data-c="solo"><span class="av">🙂</span>${T("Alleine spielen")}</button><button class="myna-kid" data-c="duo"><span class="av">👥</span>${T("Zusammen spielen")}</button></div>`,{onClose:()=>res(null)});
      d.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ d.remove(); res(b.dataset.c); }); });
    if(!choice) return false; if(choice==="solo"){ window.MYNA_SOLO=true; window.__rgRole="solo"; return true; }
    let room=id; if(FR.pendingRoom){ room="myna-"+FR.pendingRoom; FR.pendingRoom=null; }
    else if(id){ await friendsLoad(); const fs=friendsOk(); if(fs.length){ const pick=await new Promise(res=>{ const d=overlay(`<h2>👥 ${T("Mit wem spielst du?")}</h2>
        <div class="myna-card myna-row"><span style="flex:1;font-size:1.1rem">🏠 <b>${T("Meine Familie")}</b><br><span class="hint">${profiles.map(p=>esc((p.avatar||"")+" "+(p.name||""))).join(" · ")}</span></span><button class="myna-btn" data-r="own">▶️ ${T("Los")}</button></div>
        ${fs.map(f=>`<div class="myna-card myna-row"><span style="flex:1;font-size:1.1rem">👫 <b>${esc(f.fname||"")}</b><br><span class="hint">${(f.kids||[]).map(k=>esc(k.av+" "+k.n)).join(" · ")}</span></span><button class="myna-btn gold" data-inv="${esc(f.id)}">📨 ${T("Einladen")}</button><button class="myna-btn" data-join="${esc(f.id)}">▶️ ${T("Mitspielen")}</button></div>`).join("")}`,{onClose:()=>res(null)});
        d.querySelector("[data-r]").onclick=()=>{ d.remove(); res("own"); };
        d.querySelectorAll("[data-inv]").forEach(b=>b.onclick=async()=>{ const f=fs.find(x=>x.id===b.dataset.inv); try{ await inviteFriend(f); toast("📨 "+T("Einladung geschickt!")); }catch(e){} d.remove(); res("own"); });
        d.querySelectorAll("[data-join]").forEach(b=>b.onclick=()=>{ const f=fs.find(x=>x.id===b.dataset.join); d.remove(); res(f&&f.room?"myna-"+f.room:"own"); }); });
      if(!pick) return false; if(pick!=="own") room=pick; } }
    if(!id){ const d=overlay(`<h2>👥 ${T("Zusammen spielen")}</h2><p>${T("Dafür braucht ihr einen Familienraum. Eltern richten ihn im Elternbereich ein: mit dem Elternkonto anmelden oder den Familien-Code vom anderen Gerät eingeben.")}</p><button class="myna-btn" data-go="1">👨‍👩‍👧 ${T("Für Eltern")}</button>`);
      d.querySelector("[data-go]").onclick=async()=>{ d.remove(); if(await gate()) parentsArea(); }; return false; }
    const w=overlay(`<div style="text-align:center"><div style="font-size:3rem">🔄</div><h2 style="margin:0">${T("Familienraum wird gesucht …")}</h2></div>`,{close:false});
    const role=await probeHost(room); w.remove(); if(role==="error"){ toast(T("Mehrspieler ist gerade nicht erreichbar.")); window.MYNA_SOLO=true; }
    window.MYNA_ROOM=room; window.LUNO_PLAYER=role==="client"?2:1; window.__rgRole=role; return true; }

  /* ---------- 5b. Freundes-Familien: nur nach Bestätigung BEIDER Eltern (Code 24 h, einmalig), sichtbar nur Vorname/Spitzname + Figur, kein Chat ---------- */
  const FR={list:[],byId:new Map(),req:[],shownInv:LS.get("fr.inv",{})};
  const myFam=()=>fam(), owner=()=>!!(FB.user&&!FB.user.isAnonymous&&!LS.get("fam.joined",false));
  const famName=()=>LS.get("fam.name","")||(L("Familie von ","Family of ")+profiles.map(p=>p.name).filter(Boolean).slice(0,3).join(L(" und "," and ")));
  const kidCards=()=>profiles.filter(p=>p.name).map(p=>{ let fig=null; try{ const k="luno."+(p.id?p.id+".":"")+"rg.figur"; fig=JSON.parse(localStorage.getItem(k)||"null"); }catch(e){} return {n:String(p.name).slice(0,20),av:p.avatar||"🦊",fig:fig&&{fig:fig.fig,g:fig.g,hair:fig.hair,skin:fig.skin}}; });
  async function friendsLoad(){ const uid=myFam(); if(!uid||!FB.ok||!FB.user) return FR.list; const F=window.MynaFB;
    try{ FR.list=await F.list(`families/${uid}/friends`); FR.byId=new Map(FR.list.map(f=>[f.id,f])); }catch(e){}
    if(owner()) try{ FR.req=await F.list(`families/${uid}/requests`); }catch(e){}
    if(!FR.pushed&&friendsOk().length){ FR.pushed=true; friendsPushKids(); } checkInvites(); return FR.list; }
  const friendsOk=()=>FR.list.filter(f=>f.status==="ok");
  async function friendsPushKids(){ const uid=myFam(); if(!uid||!FB.user) return; const kids=kidCards(); for(const f of friendsOk()) await window.MynaFB.merge(`families/${f.id}/friends/${uid}`,{kids,fname:famName()}).catch(()=>{}); }
  async function linkCreate(){ const uid=myFam(), F=window.MynaFB, f=await F.get(`families/${uid}`); for(let i=0;i<8;i++){ const c=String(rnd(100000,999999)); if(await F.get(`links/${c}`).catch(()=>null)) continue;
      await F.set(`links/${c}`,{from:uid,fname:famName(),room:f&&f.room,exp:Date.now()+864e5,at:Date.now()}); LS.set("fr.code",{c,exp:Date.now()+864e5}); return c; } throw new Error("code"); }
  async function linkEnter(code){ const uid=myFam(), F=window.MynaFB, l=await F.get(`links/${code}`).catch(()=>null);
    if(!l||l.to||!(l.exp>Date.now())) throw new Error(L("Dieser Einladungs-Code stimmt nicht oder ist abgelaufen.","This invitation code is wrong or has expired."));
    if(l.from===uid) throw new Error(L("Das ist euer eigener Code.","That is your own code."));
    const me=await F.get(`families/${uid}`); await F.merge(`links/${code}`,{to:uid});
    await F.set(`families/${l.from}/requests/${uid}`,{fname:famName(),room:me&&me.room,code,at:Date.now()});
    await F.set(`families/${uid}/friends/${l.from}`,{fname:l.fname||L("Familie","Family"),room:l.room,status:"wartet",at:Date.now()}); await friendsLoad(); }
  async function reqConfirm(r){ const uid=myFam(), F=window.MynaFB, me=await F.get(`families/${uid}`);
    await F.set(`families/${uid}/friends/${r.id}`,{fname:r.fname,room:r.room,status:"ok",at:Date.now()});
    await F.merge(`families/${r.id}/friends/${uid}`,{fname:famName(),room:me&&me.room,status:"ok",kids:kidCards(),at:Date.now()});
    await F.del(`families/${uid}/requests/${r.id}`).catch(()=>{}); if(r.code) await F.del(`links/${r.code}`).catch(()=>{}); LS.del("fr.code"); await friendsLoad(); friendsPushKids(); }
  async function reqDecline(r){ const uid=myFam(), F=window.MynaFB; await F.del(`families/${uid}/requests/${r.id}`).catch(()=>{}); await F.del(`families/${r.id}/friends/${uid}`).catch(()=>{}); if(r.code) await F.del(`links/${r.code}`).catch(()=>{}); await friendsLoad(); }
  async function friendRemove(f){ const uid=myFam(), F=window.MynaFB; await F.del(`families/${uid}/friends/${f.id}`).catch(()=>{}); await F.del(`families/${f.id}/friends/${uid}`).catch(()=>{});
    /* neuer Raum: die entfernte Familie kommt auch mit dem alten Raum-Namen nicht mehr hinein */
    const room=rid(24); await F.merge(`families/${uid}`,{room}).catch(()=>{}); LS.set("fam.room",room); await friendsLoad(); for(const g of friendsOk()) await F.merge(`families/${g.id}/friends/${uid}`,{room}).catch(()=>{}); }
  /* Einladung eines Kindes der Freundes-Familie (nur Block-Welt/Rennen, kein Text) */
  async function inviteFriend(f){ const uid=myFam(), me=await window.MynaFB.get(`families/${uid}`).catch(()=>null), k=active();
    await window.MynaFB.merge(`families/${f.id}/friends/${uid}`,{invite:{from:k.name||L("Ein Kind","A child"),av:k.avatar||"🦊",room:(me&&me.room)||LS.get("fam.room",null),at:Date.now()}}); }
  function checkInvites(){ const now=Date.now(); for(const f of friendsOk()){ const iv=f.invite; if(!iv||!(now-iv.at<120000)||FR.shownInv[f.id]===iv.at) continue; FR.shownInv[f.id]=iv.at; LS.set("fr.inv",FR.shownInv);
      if(document.querySelector(".myna-ov")||(window.__myna&&document.getElementById("rg"))) continue;
      const d=overlay(`<div style="text-align:center"><div style="font-size:3.4rem">${esc(iv.av||"📨")}</div><h2 style="margin:0">${esc(iv.from)} ${T("lädt dich ein!")}</h2><p>${esc(f.fname||"")} · 🧱 ${T("Block-Welt")}</p><div class="myna-row" style="justify-content:center"><button class="myna-btn" data-ja="1">▶️ ${T("Mitspielen")}</button><button class="myna-btn ghost" data-nein="1">${T("Später")}</button></div></div>`);
      d.querySelector("[data-nein]").onclick=()=>d.remove(); d.querySelector("[data-ja]").onclick=()=>{ d.remove(); FR.pendingRoom=iv.room; const b=document.querySelector('[data-game="ryan"]'); if(b) b.click(); }; break; } }
  setInterval(()=>{ if(!document.hidden&&STORE&&myFam()&&FB.user) friendsLoad(); },20000);
  /* Gastgeber lässt nur die eigene Familie und bestätigte Freundes-Familien in den Raum */
  function allowedFam(f){ if(!STORE||!CFG.firebase) return true; if(!f) return !myFam(); return f===myFam()||friendsOk().some(x=>x.id===f); }
  async function friendsSection(box){ if(!owner()){ box.innerHTML=`<p class="hint">${T("Freundes-Familien verbinden geht mit dem Elternkonto auf dem ersten Gerät.")}</p>`; return; }
    await friendsLoad(); const code=LS.get("fr.code",null), hasCode=code&&code.exp>Date.now();
    box.innerHTML=`<p class="hint">${T("Cousins, Nachbarn oder Freunde mit eigenem MynaLingua-Konto. Erst wenn beide Eltern zustimmen, sehen die Kinder sich beim «Zusammen spielen» – nur Vorname und Figur, kein Chat.")}</p>
      <label class="hint">${T("So sehen andere Familien euch:")}</label><input data-k="fname" maxlength="30" value="${esc(famName())}">
      ${FR.req.map(r=>`<div class="myna-card myna-row"><span style="flex:1">🔔 <b>${esc(r.fname||"")}</b> ${T("möchte sich verbinden.")}</span><button class="myna-btn" data-ok="${esc(r.id)}">✅ ${T("Bestätigen")}</button><button class="myna-btn warn" data-no="${esc(r.id)}">${T("Ablehnen")}</button></div>`).join("")}
      ${FR.list.map(f=>`<div class="myna-card myna-row"><span style="flex:1">${f.status==="ok"?"👫":"⏳"} <b>${esc(f.fname||"")}</b>${f.status==="ok"?`<br><span class="hint">${(f.kids||[]).map(k=>esc(k.av+" "+k.n)).join(" · ")}</span>`:`<br><span class="hint">${T("wartet auf Bestätigung der anderen Familie")}</span>`}</span><button class="myna-btn warn" data-rm="${esc(f.id)}">${T("Entfernen")}</button></div>`).join("")}
      <div class="myna-row"><button class="myna-btn ghost" data-mk="1">➕ ${T("Einladungs-Code erstellen")}</button></div>${hasCode?`<div class="myna-code">${esc(code.c)}</div><p class="hint">${T("Gültig 24 Stunden, nur einmal. Die andere Familie gibt ihn in ihrem Elternbereich ein, danach bestätigst du hier.")}</p>`:""}
      <p class="hint">${T("Code einer anderen Familie eingeben:")}</p><input data-k="fcode" inputmode="numeric" maxlength="6" placeholder="123456"><button class="myna-btn ghost" data-enter="1">${T("Verbinden")}</button><div class="myna-err" data-fe></div>`;
    const er=box.querySelector("[data-fe]"), redo=()=>friendsSection(box);
    box.querySelector("[data-k=fname]").onchange=e=>{ LS.set("fam.name",e.target.value.trim().slice(0,30)); friendsPushKids(); };
    box.querySelector("[data-mk]").onclick=async()=>{ try{ await linkCreate(); redo(); }catch(e){ er.textContent=T("Das hat nicht geklappt."); } };
    box.querySelector("[data-enter]").onclick=async()=>{ const c=box.querySelector("[data-k=fcode]").value.trim(); if(!/^\d{6}$/.test(c)){ er.textContent=T("Der Code hat 6 Ziffern."); return; } try{ await linkEnter(c); redo(); toast("⏳ "+T("Jetzt muss die andere Familie bestätigen.")); }catch(e){ er.textContent=e.message||T("Das hat nicht geklappt."); } };
    box.querySelectorAll("[data-ok]").forEach(b=>b.onclick=async()=>{ await reqConfirm(FR.req.find(r=>r.id===b.dataset.ok)); redo(); toast("👫 "+T("Verbunden!")); });
    box.querySelectorAll("[data-no]").forEach(b=>b.onclick=async()=>{ await reqDecline(FR.req.find(r=>r.id===b.dataset.no)); redo(); });
    box.querySelectorAll("[data-rm]").forEach(b=>b.onclick=async()=>{ if(!confirmBox(T("Verbindung zu dieser Familie entfernen?"))) return; await friendRemove(FR.list.find(f=>f.id===b.dataset.rm)); redo(); toast("✅ "+T("Verbindung entfernt.")); }); }

  /* ---------- 6. Links nur hinter der Elternsperre ---------- */
  /* Seiten auf mynalingua.com (bestehende Webseite) */
  const LINKS={de:{privacy:"/datenschutz.html",terms:"/nutzungsbedingungen.html",imprint:"/impressum.html",delete:"/konto-loeschen.html",prices:"/preise.html"},en:{privacy:"/datenschutz.html",terms:"/en-nutzungsbedingungen.html",imprint:"/impressum.html",delete:"/en-konto-loeschen.html",prices:"/en-preise.html"}};
  function openLink(k){ if(k==="support"){ location.href="mailto:support@mynalingua.com?subject=MynaLingua"; return; } const url=WEB+((LINKS[LANG]||LINKS.de)[k]||"/"); const B=plug("Browser"); if(B) B.open({url}); else window.open(url,"_blank","noopener"); }
  function manageSub(){ const url=PLATFORM==="ios"?"https://apps.apple.com/account/subscriptions":"https://play.google.com/store/account/subscriptions"; const B=plug("Browser"); if(B) B.open({url}); else window.open(url,"_blank","noopener"); }
  function toast(t){ const d=document.createElement("div"); d.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2a2160;color:#fff;padding:12px 18px;border-radius:16px;z-index:9500;font:800 1rem Nunito,sans-serif;max-width:90vw;text-align:center"; d.textContent=t; document.body.append(d); setTimeout(()=>d.remove(),3500); }

  /* ---------- 7. Elternbereich (Store-App) ---------- */
  async function parentsArea(){ await fbInit(); const u=FB.user, signed=u&&!u.isAnonymous, joined=LS.get("fam.joined",false)&&fam();
    const micTxt=PLATFORM==="ios"?T("iPhone/iPad: Einstellungen → MynaLingua → Mikrofon und Spracherkennung einschalten."):PLATFORM==="android"?T("Android: Einstellungen → Apps → MynaLingua → Berechtigungen → Mikrofon → Zulassen."):T("Browser: beim Schloss-Symbol neben der Adresse das Mikrofon erlauben.");
    const d=overlay(`<h2>👨‍👩‍👧 ${T("Elternbereich")}</h2>
      <h3>🌐 ${T("Sprache")}</h3><select data-k="lang"><option value="de">Deutsch</option><option value="en">English</option></select>
      <h3>🔊 ${T("Lautstärke")}</h3><label class="myna-row" style="font-weight:800"><input type="checkbox" data-an="luno.musik.an" style="width:auto;margin-right:8px"> 🎵 ${T("Musik an")}</label><label class="hint">${T("Musik")}</label><input type="range" min="0" max="100" step="5" data-vol="luno.vol.musik" data-d="0.5"><label class="myna-row" style="font-weight:800"><input type="checkbox" data-an="luno.fx.an" style="width:auto;margin-right:8px"> 🔊 ${T("Geräusche an")}</label><label class="hint">${T("Geräusche")}</label><input type="range" min="0" max="100" step="5" data-vol="luno.vol.fx" data-d="0.8"><label class="hint">${T("Myna-Stimme")}</label><input type="range" min="0" max="100" step="5" data-vol="luno.vol.voice" data-d="1">
      <h3>🏎️ ${T("Autorennen")}</h3><label class="myna-row" style="font-weight:800"><input type="checkbox" data-k="tilt" style="width:auto;margin-right:8px"> ${T("Lenken durch Kippen des Tablets")}</label>
      <h3>🐦 ${T("Myna-Gespräch")}</h3><label class="myna-row" style="font-weight:800"><input type="checkbox" data-k="gespraech" style="width:auto;margin-right:8px"> ${T("Myna spricht mit dem Kind")}</label><p class="hint">${T("Myna versteht nur feste Wörter und Fragen und antwortet nur mit festen Sätzen. Kein Internet, nichts wird gespeichert.")} ${T("Unbekannte Fragen bisher:")} ${(()=>{ try{ return +localStorage.getItem("luno.gespraech.unbekannt")||0; }catch(e){ return 0; } })()}</p><label class="myna-row" style="font-weight:800"><input type="checkbox" data-ki="luno.ki.an" style="width:auto;margin-right:8px"> ${T("Myna darf frei antworten (KI, braucht Internet)")}</label><label class="myna-row" style="font-weight:800"><input type="checkbox" data-ki="luno.ki.sprachen" style="width:auto;margin-right:8px"> ${T("Myna darf andere Sprachen beibringen (Arabisch, Englisch, Japanisch …)")}</label><label class="myna-row" style="font-weight:800"><input type="checkbox" data-ki="luno.ki.name" style="width:auto;margin-right:8px"> ${T("Myna hört auf ihren Namen («Myna!»)")}</label><label class="myna-row" style="font-weight:800">⏱️ ${T("Freies Reden pro Kind und Tag")} <select data-kilimit style="width:auto;margin-left:8px">${[0,10,20,30,45,60].map(n=>`<option value="${n}">${n} ${T("Minuten")}</option>`).join("")}</select></label><p class="hint">${T("Heute schon geredet:")} ${(()=>{ try{ return window.MynaLive?Math.round(MynaLive.zeitHeute()/60):0; }catch(e){ return 0; } })()} ${T("Minuten")}</p><div class="myna-card" data-kimelden><b>🚩 ${T("Problem melden")}</b><p class="hint">${T("Letzte Myna-Antworten (nur auf diesem Gerät, 24 h):")}</p>${(()=>{ try{ const v=window.MynaLive?MynaLive.verlauf():[], m=window.MynaLive?MynaLive.meldungen():[]; return v.map((x,i)=>`<div class="myna-row" style="gap:8px"><span style="flex:1">${esc(x.text)}</span><button class="myna-btn ghost" data-melde="${i}">${T("Melden")}</button></div>`).join("")+(m.length?`<p class="hint">${T("Gesperrt/gemeldet:")} ${m.length}</p>`:""); }catch(e){ return ""; } })()}</div><p class="hint">${T("Freies Gespräch (nur mit Ihrer Zustimmung): Myna ist eine KI-Lernhelferin, kein Freund. Die Sprache des Kindes geht nur während des Gesprächs verschlüsselt an Microsoft Azure OpenAI in der EU (Schweden) – nicht zum Training, keine Speicherung bei uns. Ton wird nur gesendet, wenn das Kind spricht. Kinderschutz-Text, Azure-Inhaltsfilter (streng), eigene Prüfung vor jeder Antwort. Höchstens 8 Minuten pro Gespräch, Tageslimit einstellbar. Ohne Internet: feste Sätze.")} ${T("Gefilterte Antworten bisher:")} ${(()=>{ try{ return +localStorage.getItem("luno.ki.gefiltert")||0; }catch(e){ return 0; } })()}</p>
      <h3>⭐ ${T("Wunsch-Stern")}</h3><label class="myna-row" style="font-weight:800"><input type="checkbox" data-k="wunsch" style="width:auto;margin-right:8px"> ${T("Nach jedem richtig gesprochenen Wort einen Wunsch (Spielsachen, nie echtes Geld)")}</label>
      <h3>🔤 ${T("Buchstaben")}</h3><label class="myna-row" style="font-weight:800"><input type="checkbox" data-k="namen" style="width:auto;margin-right:8px"> ${T("Buchstabennamen zusätzlich zeigen")}</label><p class="hint">${T("Myna spricht Laute («m», «s», «sch» – jeden Laut einmal) statt Buchstabennamen. Eingeschaltet steht der Name zusätzlich daneben.")}</p>
      <h3>🧒 ${T("Kinderprofile")} <small class="hint">(${profiles.length}/${maxK()})</small></h3>
      ${profiles.map((p,i)=>`<div class="myna-card myna-row"><span style="font-size:2rem">${esc(p.avatar)}</span><b style="flex:1">${esc(p.name||T("Kind"))}</b><button class="myna-btn ghost" data-edit="${i}">✏️</button>${profiles.length>1?`<button class="myna-btn warn" data-delk="${i}">🗑️</button>`:""}</div>`).join("")}
      ${profiles.length<maxK()?`<button class="myna-btn" data-add="1">➕ ${T("Kind hinzufügen")}</button>`:`<div class="myna-card" data-limit>🔒 ${esc(limitText())}${STORE&&!curTier()?` <button class="myna-btn gold" data-up="1">⭐ ${T("Alle Spiele freischalten")}</button>`:""}</div>`}
      <p class="hint">${T("Nur Vorname oder Spitzname und ein Tier-Bild. Kein Geburtsdatum, keine Fotos.")}</p>
      <h3>⭐ ${T("Abo")}</h3><div class="myna-card">${hasSub()?"✅ "+esc(tierName(curTier())||T("MynaLingua Familie"))+" "+T("ist aktiv.")+`<br><span class="hint">${esc(L(`bis ${limits().kinder} Kinderprofile · ${limits().geraete} Geräte gleichzeitig`,`up to ${limits().kinder} child profiles · ${limits().geraete} devices at once`))}</span>`:T("Gratis-Version: Block-Welt mit 10 Wörtern.")}</div>
      <div class="myna-row"><button class="myna-btn gold" data-sub="1">${hasSub()?T("Abo ansehen"):T("Alle Spiele freischalten")}</button><button class="myna-btn ghost" data-manage="1">${T("Abo verwalten / kündigen")}</button></div>
      <h3>🔑 ${T("Elternkonto")}</h3><div data-acc></div>
      ${CFG.firebase?`<h3>👫 ${T("Freundes-Familien")}</h3><div data-fr></div>`:""}
      <h3>🎤 ${T("Mikrofon")}</h3><p class="hint">${T("Myna hört nur zu, solange der Mikrofon-Knopf leuchtet. Aufnahmen werden nicht gespeichert. Ohne Mikrofon gibt es kleine Tipp-Aufgaben statt Sprechen; Punkte gibt es nur für richtige Lösungen.")}</p><p class="hint">${micTxt}</p>
      <h3>ℹ️ ${T("Infos")}</h3><div class="myna-row"><button class="myna-btn ghost" data-l="privacy">${T("Datenschutz")}</button><button class="myna-btn ghost" data-l="terms">${T("Nutzungsbedingungen")}</button><button class="myna-btn ghost" data-l="support">${T("Hilfe & Kontakt")}</button><button class="myna-btn ghost" data-l="imprint">${T("Impressum")}</button></div>
      <p class="myna-small">MynaLingua · Medisonia GmbH, Basel</p>`);
    const sel=d.querySelector("[data-k=lang]"); sel.value=LANG; sel.onchange=()=>I18N.setLang(sel.value);
    d.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>openLink(b.dataset.l));
    d.querySelector("[data-sub]").onclick=()=>paywall(); d.querySelector("[data-manage]").onclick=manageSub;
    d.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{ d.remove(); editKid(+b.dataset.edit); });
    d.querySelectorAll("[data-delk]").forEach(b=>b.onclick=()=>{ const p=profiles[+b.dataset.delk]; if(!confirmBox(T("Profil löschen?")+" "+(p.name||""))) return;
      profiles.splice(+b.dataset.delk,1); if(!profiles.some(x=>x.id==="")) { /* erstes Profil bleibt Standard */ } LS.set("profiles",profiles); if(fam()&&FB.ok) window.MynaFB.del(`families/${fam()}/kids/${p.kid}`).catch(()=>{}); d.remove(); if(p.id===activeId) switchTo(profiles[0].id); else parentsArea(); });
    d.querySelectorAll("[data-vol]").forEach(el=>{ const k=el.dataset.vol; let v=+el.dataset.d; try{ const x=localStorage.getItem(k); if(x!=null) v=+x; }catch(e){} el.value=Math.round(v*100); el.style.padding="0"; el.oninput=()=>{ try{ localStorage.setItem(k,String(el.value/100)); window.Klang&&Klang.neu(); }catch(e){} }; });
    d.querySelectorAll("[data-an]").forEach(el=>{ const k=el.dataset.an; let an=true; try{ an=localStorage.getItem(k)!=="0"; }catch(e){} el.checked=an; el.onchange=()=>{ try{ localStorage.setItem(k,el.checked?"1":"0"); window.Klang&&Klang.neu(); }catch(e){} }; }); /* 1.0.4: Musik und Geräusche getrennt an/aus */
    { const tl=d.querySelector("[data-k=tilt]"); if(tl){ try{ tl.checked=localStorage.getItem("luno.race.tilt")==="1"; }catch(e){} tl.onchange=()=>{ try{ localStorage.setItem("luno.race.tilt",tl.checked?"1":"0"); }catch(e){} if(tl.checked&&window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(()=>{}); }; } }
    { const gs=d.querySelector("[data-k=gespraech]"); if(gs){ try{ gs.checked=localStorage.getItem("luno.gespraech.aus")!=="1"; }catch(e){} gs.onchange=()=>{ try{ localStorage.setItem("luno.gespraech.aus",gs.checked?"0":"1"); }catch(e){} }; } }
    d.querySelectorAll("[data-melde]").forEach(b=>b.onclick=()=>{ try{ const v=MynaLive.verlauf()[+b.dataset.melde]; MynaLive.meldenEmail(v&&v.text); }catch(e){} });
    { const sl=d.querySelector("[data-kilimit]"); if(sl){ try{ const v=localStorage.getItem("luno.ki.limit"); sl.value=v==null||v===""?"30":v; }catch(e){} sl.onchange=()=>{ try{ localStorage.setItem("luno.ki.limit",sl.value); }catch(e){} }; } }
    d.querySelectorAll("[data-ki]").forEach(c=>{ const k=c.dataset.ki; try{ c.checked=localStorage.getItem(k)==="1"; }catch(e){} c.onchange=()=>{ try{ localStorage.setItem(k,c.checked?"1":"0"); if(k==="luno.ki.sprachen"&&!c.checked) localStorage.removeItem("luno.ki.lern"); }catch(e){} }; });
    { const ws=d.querySelector("[data-k=wunsch]"); if(ws){ try{ ws.checked=localStorage.getItem("luno.wunsch.aus")!=="1"; }catch(e){} ws.onchange=()=>{ try{ localStorage.setItem("luno.wunsch.aus",ws.checked?"0":"1"); }catch(e){} }; } }
    { const nm=d.querySelector("[data-k=namen]"); if(nm&&window.Laut){ nm.checked=Laut.namen(); nm.onchange=()=>Laut.setNamen(nm.checked); } }
    const add=d.querySelector("[data-add]"); if(add) add.onclick=()=>{ d.remove(); editKid(-1); };
    const upk=d.querySelector("[data-up]"); if(upk) upk.onclick=()=>paywall();
    const acc=d.querySelector("[data-acc]");
    if(!CFG.firebase){ acc.innerHTML=`<p class="hint">${T("Konto, Synchronisierung und Familien-Code werden bei der Einrichtung der App aktiviert. Alles bleibt bis dahin auf diesem Gerät.")}</p>`; return; }
    if(signed){ acc.innerHTML=`<div class="myna-card">✅ ${T("Angemeldet als")} <b>${esc(u.email||"Apple/Google")}</b><br><span class="hint">${T("Fortschritt wird auf allen Geräten synchronisiert.")}</span></div>
        <p>${T("Familien-Code für ein weiteres Gerät:")}</p><div class="myna-code">${esc(LS.get("fam.code","------"))}</div><div class="myna-row"><button class="myna-btn ghost" data-renew="1">🔄 ${T("Neuen Code erstellen")}</button></div>
        <div class="myna-row"><button class="myna-btn ghost" data-out="1">${T("Abmelden")}</button><button class="myna-btn warn" data-del="1">🗑️ ${T("Konto löschen")}</button></div>`;
      devList(acc); { const fr=d.querySelector("[data-fr]"); if(fr) friendsSection(fr); }
      acc.querySelector("[data-renew]").onclick=async()=>{ try{ await newCode(fam()); d.remove(); parentsArea(); }catch(e){ toast(T("Das hat nicht geklappt.")); } };
      acc.querySelector("[data-out]").onclick=async()=>{ await pushKids(); await rcLogout(); await window.MynaFB.signOut(); ["fam.uid","fam.room","fam.code","fam.email"].forEach(LS.del); d.remove(); parentsArea(); };
      acc.querySelector("[data-del]").onclick=()=>{ d.remove(); deleteFlow(); }; return; }
    if(joined){ acc.innerHTML=`<div class="myna-card">👥 ${T("Dieses Gerät ist mit einem Familienraum verbunden.")}</div><button class="myna-btn ghost" data-leave="1">${T("Verbindung trennen")}</button>`;
      acc.querySelector("[data-leave]").onclick=async()=>{ const uid=fam(), F=window.MynaFB; await F.del(`families/${uid}/devices/${DEV}`).catch(()=>{}); await F.del(`families/${uid}/members/${F.uid()}`).catch(()=>{}); ["fam.uid","fam.room","fam.joined","premium"].forEach(LS.del); devBlocked=false; markLocks(); d.remove(); parentsArea(); }; return; }
    acc.innerHTML=`<p class="hint">${T("Optional: Mit einem Elternkonto bleibt der Fortschritt auf allen Geräten erhalten, und ihr könnt zu zweit spielen.")}</p>
      <div class="myna-row">${PLATFORM==="ios"?`<button class="myna-btn dark" data-apple="1"> ${T("Mit Apple anmelden")}</button>`:""}${PLATFORM==="android"?`<button class="myna-btn ghost" data-google="1">G ${T("Mit Google anmelden")}</button>`:""}</div>
      <input data-k="email" type="email" autocomplete="email" placeholder="${esc(T("E-Mail"))}"><input data-k="pw" type="password" autocomplete="current-password" placeholder="${esc(T("Passwort (mind. 8 Zeichen)"))}">
      <div class="myna-row"><button class="myna-btn" data-in="1">${T("Anmelden")}</button><button class="myna-btn ghost" data-new="1">${T("Konto erstellen")}</button><button class="myna-btn ghost" data-reset="1">${T("Passwort vergessen")}</button></div>
      <div class="myna-err" data-e></div>
      <h3>👥 ${T("Zweites Gerät")}</h3><p class="hint">${T("Familien-Code vom ersten Gerät eingeben:")}</p><input data-k="code" inputmode="numeric" maxlength="6" placeholder="123456"><button class="myna-btn ghost" data-join="1">${T("Verbinden")}</button>`;
    const er=acc.querySelector("[data-e]"), val=k=>acc.querySelector(`[data-k=${k}]`).value.trim(), F=window.MynaFB;
    const run=async(fn)=>{ er.textContent=""; try{ await fn(); for(let i=0;i<50&&!(FB.user&&FB.pending);i++) await new Promise(r=>setTimeout(r,100)); if(FB.pending) await FB.pending; d.remove(); toast("✅ "+T("Erledigt")); parentsArea(); }catch(e){ er.textContent=authErr(e); } };
    acc.querySelector("[data-in]").onclick=()=>run(()=>F.signIn(val("email"),val("pw")));
    acc.querySelector("[data-new]").onclick=()=>{ if(val("pw").length<8){ er.textContent=T("Das Passwort braucht mindestens 8 Zeichen."); return; } run(()=>F.signUp(val("email"),val("pw"))); };
    acc.querySelector("[data-reset]").onclick=async()=>{ try{ await F.reset(val("email")); er.textContent=T("E-Mail zum Zurücksetzen wurde gesendet."); }catch(e){ er.textContent=authErr(e); } };
    acc.querySelector("[data-join]").onclick=()=>{ const c=val("code"); if(!/^\d{6}$/.test(c)){ er.textContent=T("Der Code hat 6 Ziffern."); return; } run(()=>joinWithCode(c)); };
    const ap=acc.querySelector("[data-apple]"); if(ap) ap.onclick=()=>run(()=>nativeSignIn("apple"));
    const gg=acc.querySelector("[data-google]"); if(gg) gg.onclick=()=>run(()=>nativeSignIn("google")); }
  /* Elternbereich: verbundene Geräte (zählen zur Gerätegrenze), einzeln entfernen */
  async function devList(acc){ const uid=fam(); if(!uid) return; const box=document.createElement("div"); acc.prepend(box);
    let list=[]; try{ list=(await window.MynaFB.list(`families/${uid}/devices`)).filter(x=>!x.removed); }catch(e){ return; } const now=Date.now();
    box.innerHTML=`<p><b>📱 ${T("Geräte")}</b> <small class="hint">(${list.length}/${limits().geraete})</small></p>`+list.map(x=>`<div class="myna-card myna-row"><span style="flex:1">${esc(x.name||"Gerät")}${x.id===DEV?" · "+T("dieses Gerät"):""}<br><span class="hint">${devActive(x,now)?"🟢 "+T("spielt gerade"):x.blocked?"🟠 "+T("wartet (Gerätegrenze)"):"⚪ "+T("nicht aktiv")}</span></span>${x.id===DEV?"":`<button class="myna-btn warn" data-rmdev="${esc(x.id)}">${T("Entfernen")}</button>`}</div>`).join("")+`<p class="hint">${esc(limitText())}</p>`;
    box.querySelectorAll("[data-rmdev]").forEach(b=>b.onclick=async()=>{ if(!confirmBox(T("Gerät entfernen?"))) return; try{ await window.MynaFB.merge(`families/${uid}/devices/${b.dataset.rmdev}`,{removed:true,seen:0}); b.closest(".myna-card").remove(); }catch(e){ toast(T("Das hat nicht geklappt.")); } }); }
  async function nativeSignIn(kind){ const A=plug("FirebaseAuthentication"); if(!A) throw new Error(T("Nur in der App möglich."));
    const r=kind==="apple"?await A.signInWithApple({skipNativeAuth:true}):await A.signInWithGoogle({skipNativeAuth:true}); const c=r.credential||{};
    await window.MynaFB.signInWithCredential(kind,{idToken:c.idToken,rawNonce:c.nonce,accessToken:c.accessToken}); }
  function authErr(e){ const c=(e&&e.code)||""; return /invalid-email/.test(c)?T("Die E-Mail-Adresse stimmt nicht."):/wrong-password|invalid-credential|user-not-found/.test(c)?T("E-Mail oder Passwort stimmt nicht."):/email-already-in-use/.test(c)?T("Für diese E-Mail gibt es schon ein Konto."):/network/.test(c)?T("Keine Internetverbindung."):/requires-recent-login/.test(c)?T("Bitte zuerst neu anmelden."):(e&&e.message)||T("Das hat nicht geklappt."); }
  function confirmBox(t){ return window.confirm(t); }
  function editKid(i){ const p=i>=0?profiles[i]:{id:"p"+rid(5),kid:"k_"+rid(10),name:"",avatar:AVATARS[profiles.length%AVATARS.length]}; let av=p.avatar;
    const d=overlay(`<h2>${i>=0?"✏️ "+T("Profil ändern"):"➕ "+T("Kind hinzufügen")}</h2><label>${T("Vorname oder Spitzname")}</label><input data-k="n" maxlength="20" value="${esc(p.name)}" placeholder="${esc(T("z. B. Lina"))}">
      <label>${T("Bild")}</label><div class="myna-avs">${AVATARS.map(a=>`<button data-a="${a}" class="${a===av?"on":""}">${a}</button>`).join("")}</div><div class="myna-row" style="margin-top:12px"><button class="myna-btn" data-save="1">${T("Speichern")}</button></div>`,{onClose:()=>parentsArea()});
    d.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ av=b.dataset.a; d.querySelectorAll("[data-a]").forEach(x=>x.classList.toggle("on",x===b)); });
    d.querySelector("[data-save]").onclick=()=>{ p.name=d.querySelector("[data-k=n]").value.trim().slice(0,20); p.avatar=av; p.updated=Date.now(); if(i<0) profiles.push(p); LS.set("profiles",profiles); schedulePush(); d.remove(); if(p.id===activeId) pill(); parentsArea(); }; }
  function deleteFlow(){ const d=overlay(`<h2>🗑️ ${T("Konto löschen")}</h2><p>${T("Das Elternkonto, alle Kinderprofile und der gespeicherte Fortschritt werden endgültig gelöscht. Das kann man nicht rückgängig machen.")}</p>
      <p class="hint">${T("Ein laufendes Abo wird dadurch nicht beendet. Bitte zusätzlich in den Abo-Einstellungen von Apple bzw. Google kündigen.")}</p><p>${T("Zum Bestätigen LÖSCHEN eintippen:")}</p><input data-k="c" autocapitalize="characters"><div class="myna-err"></div>
      <button class="myna-btn warn" data-go="1">${T("Endgültig löschen")}</button> <button class="myna-btn ghost" data-sub="1">${T("Abo verwalten / kündigen")}</button>`);
    d.querySelector("[data-sub]").onclick=manageSub;
    d.querySelector("[data-go]").onclick=async()=>{ const er=d.querySelector(".myna-err"); if(!/^(LÖSCHEN|LOESCHEN|DELETE)$/i.test(d.querySelector("[data-k=c]").value.trim())){ er.textContent=T("Bitte LÖSCHEN eintippen."); return; }
      try{ await deleteAccount(); d.remove(); toast("✅ "+T("Konto und alle Daten wurden gelöscht.")); }catch(e){ er.textContent=authErr(e); } }; }

  /* ---------- Einbindung ---------- */
  window.MynaFamily={_baseId:baseId,_periodOf:periodOf,_setPremium:i=>setPremium(i),gate,parentsArea,paywall,beforeBlockWorld,roomId,premium,pickKid,askParents,profiles:()=>profiles,active,limits,tier:curTier,ABO,devBeat:o=>devBeat(o),devBlocked:()=>devBlocked,
    famId:()=>fam(),allowedFam,friends:()=>FR.list,friendsLoad,linkCreate,linkEnter,reqConfirm,friendRemove,inviteFriend};
  if(STORE){
    addEventListener("click",async e=>{ const t=e.target;
      if(t.closest("#btn-parents")){ e.stopImmediatePropagation(); e.preventDefault(); if(await gate()) parentsArea(); return; }
      if(t.closest("#kid-pill")){ e.stopImmediatePropagation(); e.preventDefault(); pickKid(); return; }
      const g=t.closest("[data-game]"); if(g&&!premium()){ const k=g.dataset.game; if(!FREE.includes(k)){ if(TRIAL_GAMES[k]&&LS.get("trial."+k,0)<TRIAL_GAMES[k]){ LS.set("trial."+k,LS.get("trial."+k,0)+1); setTimeout(markLocks,500); return; }
          e.stopImmediatePropagation(); e.preventDefault(); try{ $("#dlg-games").close(); }catch(x){} askParents(); } } },true);
    pill(); markLocks(); new MutationObserver(()=>markLocks()).observe(document.body,{childList:true,subtree:false});
    if(profiles.length>1&&!sessionStorage.getItem("myna.picked")){ sessionStorage.setItem("myna.picked","1"); pickKid(); }
    fbInit(); rcInit();
  } else {
    /* Web: Elternbereich ebenfalls hinter der Elternsperre */
    addEventListener("click",async e=>{ if(!e.target.closest("#btn-parents,#kid-pill")||e.__mynaOk) return; e.stopImmediatePropagation(); e.preventDefault(); if(await gate()){ const b=$("#btn-parents"); const ev=new MouseEvent("click",{bubbles:true}); ev.__mynaOk=true; b.dispatchEvent(ev); } },true);
  }
})();
