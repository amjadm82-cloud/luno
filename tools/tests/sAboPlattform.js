// Nachtrag 22.12.2026: Abo-Erkennung iOS + Android. RevenueCat liefert auf Android «abo-id:basisabo-id» (mynalingua_family_monthly:monthly).
// Prüft je Plattform: Preise Monat/Jahr in der Kaufseite, Kauf Jahr → Premium + «Aktiv · Jährlich», Wechsel auf Monat, Wiederherstellen,
// Premium allein über das Entitlement «premium» (auch mit unbekannter Produkt-ID), kein Premium ohne Entitlement.
// Start: node mockfb_srv.js & ; node sAboPlattform.js
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const errs=[]; const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8'); const OUT={};
 for(const plat of ['ios','android']){ const R=OUT[plat]={};
  const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.addInitScript(plat=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); window.confirm=()=>true;
   const A=plat==='android', id=(sub,plan)=>A?sub+':'+plan:sub;
   const pk=[{identifier:'$rc_monthly',packageType:'MONTHLY',product:{identifier:id('mynalingua_family_monthly','monthly'),priceString:'CHF 10.00'}},
             {identifier:'$rc_annual',packageType:'ANNUAL',product:{identifier:id('mynalingua_family_yearly','yearly'),priceString:'CHF 60.00'}}];
   const ci=()=>{ const p=localStorage.getItem('mockProd'), e=localStorage.getItem('mockEnt')||'premium'; return {entitlements:{active:p?{[e]:{identifier:e,isActive:true,expirationDate:'2027-12-31',productIdentifier:p}}:{}}}; };
   window.__calls=[];
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>plat,Plugins:{App:{addListener:()=>{}},Browser:{open:async o=>{ window.__opened=o.url; }},
    Purchases:{configure:async o=>{ window.__calls.push('configure:'+o.apiKey); },getCustomerInfo:async()=>({customerInfo:ci()}),logIn:async o=>({customerInfo:ci()}),logOut:async()=>{},
     getOfferings:async()=>({current:{identifier:'default',availablePackages:pk}}),
     purchasePackage:async o=>{ window.__calls.push('buy:'+o.aPackage.identifier+':'+o.aPackage.product.identifier+(o.googleProductChangeInfo?':alt='+o.googleProductChangeInfo.oldProductIdentifier:'')); localStorage.setItem('mockProd',o.aPackage.product.identifier); return {customerInfo:ci()}; },
     restorePurchases:async()=>{ window.__calls.push('restore'); return {customerInfo:ci()}; }}}}; },plat);
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(plat+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  const close=()=>p.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove()));
  const pay=async()=>{ await close(); await p.evaluate(()=>MynaFamily.paywall()); await p.waitForSelector('.myna-tier'); await p.waitForTimeout(200); };
  const card=()=>p.$eval('.myna-ov:last-child',e=>e.innerText.replace(/\s+/g,' '));
  const pr=()=>p.$eval('.myna-tier .pr',e=>e.innerText.replace(/\s+/g,' '));
  // 1) Ohne Abo: Preise je Zeitraum
  await pay(); R.ohneAbo=await p.evaluate(()=>MynaFamily.premium()); R.preisJahr=await pr(); await p.click('[data-per="m"]'); R.preisMonat=await pr();
  // 2) Kauf Jahr
  await p.click('[data-per="y"]'); await p.click('[data-buy]'); await p.waitForTimeout(500);
  R.kaufJahr={premium:await p.evaluate(()=>MynaFamily.premium()),stufe:await p.evaluate(()=>MynaFamily.tier()&&MynaFamily.tier().id),gespeichert:await p.evaluate(()=>JSON.parse(localStorage.getItem('luno.premium')||'null')?.prod)};
  await pay(); R.anzeigeNachJahr=(await card()).match(/Aktiv:[^·]*·\s*\S+/)?.[0]; R.jahrMarkiert=await p.$eval('.myna-tier',e=>e.classList.contains('on'));
  // 3) Wechsel auf Monat
  await p.click('[data-per="m"]'); await p.click('[data-buy]'); await p.waitForTimeout(500); await pay(); R.anzeigeNachMonat=(await card()).match(/Aktiv:[^·]*·\s*\S+/)?.[0];
  // 4) Wiederherstellen (lokaler Stand gelöscht)
  await p.evaluate(()=>localStorage.removeItem('luno.premium')); await p.click('[data-r]'); await p.waitForTimeout(500); R.wiederhergestellt=await p.evaluate(()=>MynaFamily.premium());
  // 5) Entitlement zuerst: unbekannte Produkt-ID, aber Entitlement «premium» aktiv → Premium
  R.nurEntitlement=await p.evaluate(()=>{ localStorage.removeItem('luno.premium'); MynaFamily._setPremium({entitlements:{active:{premium:{isActive:true,productIdentifier:'promo_gutschein:p1m'}}}}); return MynaFamily.premium(); });
  R.anderesEntitlementOhneProdukt=await p.evaluate(()=>{ MynaFamily._setPremium({entitlements:{active:{beta:{isActive:true,productIdentifier:'irgendwas'}}}}); return MynaFamily.premium(); });
  R.keinEntitlement=await p.evaluate(()=>{ MynaFamily._setPremium({entitlements:{active:{}}}); return MynaFamily.premium(); });
  R.idHilfen=await p.evaluate(()=>[MynaFamily._baseId('mynalingua_family_monthly:monthly'),MynaFamily._baseId('mynalingua_family_yearly'),MynaFamily._periodOf('mynalingua_family_yearly:yearly'),MynaFamily._periodOf('mynalingua_family_monthly')]);
  R.aufrufe=await p.evaluate(()=>window.__calls);
  await ctx.close(); }
 console.log(JSON.stringify(OUT,null,1)); console.log('Fehler:',errs); await b.close(); })();
