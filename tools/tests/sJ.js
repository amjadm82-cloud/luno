const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const errs=[]; const MOCK=fs.readFileSync('mockfb_client.js','utf8');
 const mk=async(name,native)=>{ const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); window.confirm=()=>true;
   let ent=null; const ci=()=>({entitlements:{active:ent?{premium:{expirationDate:'2027-01-01'}}:{}}});
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{App:{addListener:()=>{}},Browser:{open:async o=>{ window.__opened=o.url; }},
    Purchases:{configure:async o=>{ window.__rcUser=o.appUserID; },getCustomerInfo:async()=>({customerInfo:ci()}),logIn:async o=>{ window.__rcUser=o.appUserID; return {customerInfo:ci()}; },logOut:async()=>{ window.__rcUser=null; },
     getOfferings:async()=>({current:{availablePackages:[{packageType:'MONTHLY',product:{priceString:'CHF 10.00'}},{packageType:'ANNUAL',product:{priceString:'CHF 60.00'}}]}}),
     purchasePackage:async()=>{ ent=1; localStorage.setItem('mockEnt','1'); return {customerInfo:ci()}; }, restorePurchases:async()=>{ if(localStorage.getItem('mockEnt')) ent=1; return {customerInfo:ci()}; }}}}; });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1200); return p; };
 const solve=async p=>{ const q=await p.$eval('.myna-q',e=>e.innerText); let a; const m=q.match(/(\d+)\s*×\s*(\d+)/); if(m) a=String(+m[1]*+m[2]); else { const W={null:0,eins:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9}; a=q.split('\n').pop().split('–').map(x=>W[x.trim()]).join(''); }
   for(const c of a) await p.click(`.myna-pad button[data-n="${c}"]`); await p.click('.myna-pad button[data-n="ok"]'); await p.waitForTimeout(400); };
 const parents=async p=>{ await p.click('#btn-parents'); await p.waitForSelector('.myna-q'); await solve(p); await p.waitForSelector('[data-acc]'); };
 const R={};
 // Gerät A: Konto anlegen, 2 Kinder, Code
 const A=await mk('A'); await parents(A); await A.fill('[data-k=email]','eltern@test.ch'); await A.fill('[data-k=pw]','geheim123'); await A.click('[data-new]'); await A.waitForTimeout(1500);
 await A.waitForSelector('.myna-code'); R.code=await A.$eval('.myna-code',e=>e.textContent); R.rcUser=await A.evaluate(()=>window.__rcUser);
 await A.click('[data-edit="0"]'); await A.fill('[data-k=n]','Ryan'); await A.click('[data-save]'); await A.waitForTimeout(300); await A.click('[data-add]'); await A.fill('[data-k=n]','Adam'); await A.click('[data-a="🐼"]'); await A.click('[data-save]'); await A.waitForTimeout(300);
 await A.evaluate(()=>{ localStorage.setItem('luno.rg.taler','123'); dispatchEvent(new Event('myna-progress')); }); await A.waitForTimeout(5000);
 const db=await (await fetch('http://127.0.0.1:9100',{method:'POST',body:JSON.stringify({op:'dump'})})).json(); R.cloudKids=Object.keys(db).filter(k=>k.includes('/kids/')).map(k=>db[k].name+(db[k].progress['rg.taler']?':'+db[k].progress['rg.taler']:'')); 
 // Kauf + Wiederherstellen
 await A.click('[data-sub]'); await A.click('[data-buy="familie"]'); await A.waitForTimeout(500); R.premiumA=await A.evaluate(()=>MynaFamily.premium());
 // Gerät B: Familien-Code
 const B=await mk('B'); await parents(B); await B.fill('[data-k=code]',R.code); await B.click('[data-join]'); await B.waitForTimeout(3000);
 R.kidsB=await B.evaluate(()=>JSON.parse(localStorage.getItem('luno.profiles')).map(p=>p.name)); R.roomSame=(await A.evaluate(()=>localStorage.getItem('luno.fam.room')))===(await B.evaluate(()=>localStorage.getItem('luno.fam.room')));
 R.takerB=await B.evaluate(()=>localStorage.getItem('luno.rg.taler'));
 // falscher Code auf Gerät C
 const C=await mk('C'); await parents(C); await C.fill('[data-k=code]','000001'); await C.click('[data-join]'); await C.waitForTimeout(1500); R.wrongCode=await C.$eval('[data-e]',e=>e.textContent);
 // Gerät A: Konto löschen
 await A.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove())); await parents(A); await A.click('[data-del]'); await A.fill('[data-k=c]','LÖSCHEN'); await A.click('[data-go]'); await A.waitForTimeout(2000);
 const db2=await (await fetch('http://127.0.0.1:9100',{method:'POST',body:JSON.stringify({op:'dump'})})).json(); R.afterDelete=Object.keys(db2); R.localFam=await A.evaluate(()=>localStorage.getItem('luno.fam.uid'));
 // Link hinter Sperre
 await A.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove())); await parents(A); await A.click('[data-l="privacy"]'); R.link=await A.evaluate(()=>window.__opened);
 console.log(JSON.stringify(R,null,1)); console.log(errs); await b.close(); })();
