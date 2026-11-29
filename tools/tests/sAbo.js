// Teil E – Abo-Stufen (Sandbox-Ersatz): Familie 2 Kinder/2 Geräte, Wechsel auf Familie Plus → 4, Gerätegrenze gleichzeitig, Familien-Code zählt mit, kein Familienfreigabe-Text
// Vorbereitung: mockfb_srv.js (Port 9100) frisch gestartet, Web-Server 8805
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const errs=[]; const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8'); const R={};
 const dbOp=o=>fetch('http://127.0.0.1:9100',{method:'POST',body:JSON.stringify(o)}).then(r=>r.json());
 const mk=async(name)=>{ const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); window.confirm=()=>true;
   const prods=['mynalingua_family_monthly','mynalingua_family_yearly','mynalingua_familyplus_monthly','mynalingua_familyplus_yearly','mynalingua_familymax_monthly','mynalingua_familymax_yearly'];
   const price={family_monthly:'CHF 10.00',family_yearly:'CHF 60.00',familyplus_monthly:'CHF 16.00',familyplus_yearly:'CHF 96.00',familymax_monthly:'CHF 22.00',familymax_yearly:'CHF 132.00'};
   const ci=()=>{ const p=localStorage.getItem('mockProd'); return {entitlements:{active:p?{premium:{expirationDate:'2027-01-01',productIdentifier:p}}:{}}}; };
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{App:{addListener:()=>{}},Browser:{open:async o=>{ window.__opened=o.url; }},
    Purchases:{configure:async o=>{},getCustomerInfo:async()=>({customerInfo:ci()}),logIn:async o=>({customerInfo:ci()}),logOut:async()=>{},
     getOfferings:async()=>({current:{availablePackages:prods.map(id=>({identifier:id,packageType:/yearly/.test(id)?'ANNUAL':'MONTHLY',product:{identifier:id,priceString:price[id.replace('mynalingua_','')]}}))}}),
     purchasePackage:async o=>{ window.__bought=o.aPackage.product.identifier; localStorage.setItem('mockProd',o.aPackage.product.identifier); return {customerInfo:ci()}; }, restorePurchases:async()=>({customerInfo:ci()})}}}; });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1200); return p; };
 const solve=async p=>{ const q=await p.$eval('.myna-q',e=>e.innerText); let a; const m=q.match(/(\d+)\s*×\s*(\d+)/); if(m) a=String(+m[1]*+m[2]); else { const W={null:0,eins:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9}; a=q.split('\n').pop().split('–').map(x=>W[x.trim()]).join(''); }
   for(const c of a) await p.click(`.myna-pad button[data-n="${c}"]`); await p.click('.myna-pad button[data-n="ok"]'); await p.waitForTimeout(400); };
 const close=p=>p.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove()));
 const parents=async p=>{ await close(p); await p.click('#btn-parents'); await p.waitForSelector('.myna-q'); await solve(p); await p.waitForSelector('[data-acc]'); };
 // Gerät A: Konto, Kauf «Familie» (Jahr)
 const A=await mk('A'); await parents(A); await A.fill('[data-k=email]','abo@test.ch'); await A.fill('[data-k=pw]','geheim123'); await A.click('[data-new]'); await A.waitForTimeout(1500); await A.waitForSelector('.myna-code'); R.code=await A.$eval('.myna-code',e=>e.textContent);
 await A.click('[data-sub]'); await A.waitForSelector('.myna-tier'); R.tiers=await A.$$eval('.myna-tier',x=>x.map(e=>e.innerText.replace(/\s+/g,' ').trim()));
 R.noFamilySharing=!(await A.$eval('.myna-ov:last-child',e=>e.innerText)).includes('Familienfreigabe ist möglich');
 await A.screenshot({path:'/tmp/fg/abo-stufen.png'});
 await A.click('[data-buy="familie"]'); await A.waitForTimeout(600); R.bought=await A.evaluate(()=>window.__bought); R.tierA=await A.evaluate(()=>MynaFamily.tier()&&MynaFamily.tier().id); R.limitsA=await A.evaluate(()=>MynaFamily.limits());
 // Kinder: 2 erlaubt, 3. gesperrt mit Hinweis
 await parents(A); await A.click('[data-edit="0"]'); await A.fill('[data-k=n]','Ryan'); await A.click('[data-save]'); await A.waitForTimeout(300); await A.click('[data-add]'); await A.fill('[data-k=n]','Adam'); await A.click('[data-save]'); await A.waitForTimeout(400);
 R.addAfter2=await A.$('[data-add]').then(x=>!!x); R.limitHint=await A.$eval('[data-limit]',e=>e.innerText.trim()).catch(()=>null);
 await A.waitForTimeout(1500); R.cloudAbo=(await dbOp({op:'dump'}))['families/u1']; R.cloudAbo=R.cloudAbo&&R.cloudAbo.abo;
 // Gerät B: Familien-Code → 2. Gerät erlaubt
 const B=await mk('B'); await parents(B); await B.fill('[data-k=code]',R.code); await B.click('[data-join]'); await B.waitForTimeout(3000); R.joinedB=await B.evaluate(()=>localStorage.getItem('luno.fam.joined')); R.premiumB=await B.evaluate(()=>MynaFamily.premium()); R.tierB=await B.evaluate(()=>MynaFamily.tier()&&MynaFamily.tier().id);
 // Gerät C: 3. Gerät → abgewiesen
 const C=await mk('C'); await parents(C); await C.fill('[data-k=code]',R.code); await C.click('[data-join]'); await C.waitForTimeout(2500); R.joinC=await C.$eval('[data-e]',e=>e.textContent); R.joinedC=await C.evaluate(()=>localStorage.getItem('luno.fam.joined'));
 // Gleichzeitig: fremdes aktives Gerät mit früherem Start → B ist über der Grenze
 await dbOp({op:'set',p:'families/u1/devices/d_fremd',d:{name:'Test-Tablet',seen:Date.now(),since:1,blocked:false,first:1}});
 await B.evaluate(()=>MynaFamily.devBeat()); await B.waitForTimeout(800); R.blockedB=await B.evaluate(()=>MynaFamily.devBlocked()); R.premiumBblocked=await B.evaluate(()=>MynaFamily.premium());
 R.devOverlay=await B.$eval('.myna-ov:last-child',e=>e.innerText.replace(/\s+/g,' ').slice(0,120)).catch(()=>null);
 await B.click('.myna-ov:last-child [data-go]'); await B.waitForSelector('.myna-q'); await solve(B); await B.waitForTimeout(400); R.devHint=await B.$eval('.myna-ov:last-child',e=>e.innerText.replace(/\s+/g,' ').slice(0,200));
 // Gerät A: Geräte-Liste, fremdes Gerät entfernen
 await parents(A); await A.waitForTimeout(800); R.devList=await A.$$eval('[data-rmdev]',x=>x.map(e=>e.dataset.rmdev)); await A.click('[data-rmdev="d_fremd"]'); await A.waitForTimeout(500);
 await B.evaluate(()=>MynaFamily.devBeat()); await B.waitForTimeout(800); R.blockedBafter=await B.evaluate(()=>MynaFamily.devBlocked());
 // Wechsel auf Familie Plus → 4 Kinder, 4 Geräte; C kommt jetzt rein
 await close(A); await parents(A); await A.click('[data-sub]'); await A.waitForSelector('.myna-tier.on'); R.curMarked=await A.$eval('.myna-tier.on b',e=>e.textContent);
 await A.click('[data-per="m"]'); await A.click('[data-buy="familieplus"]'); await A.waitForTimeout(800); R.bought2=await A.evaluate(()=>window.__bought); R.tierA2=await A.evaluate(()=>MynaFamily.tier().id); R.limitsA2=await A.evaluate(()=>MynaFamily.limits());
 await parents(A); R.addAfterUpgrade=await A.$('[data-add]').then(x=>!!x); await A.waitForTimeout(1500);
 await close(C); await parents(C); await C.fill('[data-k=code]',R.code); await C.click('[data-join]'); await C.waitForTimeout(3000); R.joinedC2=await C.evaluate(()=>localStorage.getItem('luno.fam.joined')); R.tierC=await C.evaluate(()=>MynaFamily.tier()&&MynaFamily.tier().id);
 console.log(JSON.stringify(R,null,1)); console.log('Fehler:',errs); await b.close(); })();
