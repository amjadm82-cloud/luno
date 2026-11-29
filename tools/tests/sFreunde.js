// Teil B: Freundes-Familien – Code (24 h, einmalig), erst nach Bestätigung beider Eltern sichtbar, Einladung, Entfernen wirkt sofort, fremder Code kommt nicht rein
// Vorbereitung: mockfb_srv.js frisch (Port 9100), Web-Server 8805
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const errs=[]; const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8'); const R={};
 const dbOp=o=>fetch('http://127.0.0.1:9100',{method:'POST',body:JSON.stringify(o)}).then(r=>r.json());
 const mk=async(name)=>{ const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); window.confirm=()=>true; localStorage.setItem('luno.rg.figur',JSON.stringify({fig:'b_fussball'}));
   const ci=()=>({entitlements:{active:{premium:{expirationDate:'2027-01-01',productIdentifier:'mynalingua_family_yearly'}}}});
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{App:{addListener:()=>{}},Browser:{open:async()=>{}},Purchases:{configure:async()=>{},getCustomerInfo:async()=>({customerInfo:ci()}),logIn:async()=>({customerInfo:ci()}),logOut:async()=>{},getOfferings:async()=>({current:{availablePackages:[]}}),purchasePackage:async()=>({customerInfo:ci()}),restorePurchases:async()=>({customerInfo:ci()})}}}; });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1200); return p; };
 const solve=async p=>{ const q=await p.$eval('.myna-q',e=>e.innerText); let a; const m=q.match(/(\d+)\s*×\s*(\d+)/); if(m) a=String(+m[1]*+m[2]); else { const W={null:0,eins:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9}; a=q.split('\n').pop().split('–').map(x=>W[x.trim()]).join(''); }
   for(const c of a) await p.click(`.myna-pad button[data-n="${c}"]`); await p.click('.myna-pad button[data-n="ok"]'); await p.waitForTimeout(400); };
 const close=p=>p.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove()));
 const parents=async p=>{ await close(p); await p.click('#btn-parents'); await p.waitForSelector('.myna-q'); await solve(p); await p.waitForSelector('[data-acc]'); };
 const account=async(p,mail,kid)=>{ await parents(p); await p.fill('[data-k=email]',mail); await p.fill('[data-k=pw]','geheim123'); await p.click('[data-new]'); await p.waitForSelector('.myna-code'); await p.click('[data-edit="0"]'); await p.fill('[data-k=n]',kid); await p.click('[data-save]'); await p.waitForTimeout(400); };
 const A=await mk('A'), B=await mk('B'), C=await mk('C');
 await account(A,'a@test.ch','Ryan'); await account(B,'b@test.ch','Lina'); await account(C,'c@test.ch','Noah');
 const uid=p=>p.evaluate(()=>MynaFamily.famId()); const ua=await uid(A), ub=await uid(B), uc=await uid(C);
 // A erstellt Code
 await parents(A); await A.waitForSelector('[data-fr] [data-mk]'); await A.click('[data-fr] [data-mk]'); await A.waitForSelector('[data-fr] .myna-code'); const code=await A.$eval('[data-fr] .myna-code',e=>e.textContent.trim()); R.code=/^\d{6}$/.test(code);
 R.linkExp=await dbOp({op:'get',p:'links/'+code}).then(l=>Math.round((l.exp-Date.now())/36e5));
 // B gibt Code ein → wartet
 await parents(B); await B.waitForSelector('[data-fr] [data-k=fcode]'); await B.fill('[data-fr] [data-k=fcode]',code); await B.click('[data-fr] [data-enter]'); await B.waitForTimeout(1200);
 R.bPending=await B.$eval('[data-fr]',e=>e.innerText.includes('wartet auf Bestätigung'));
 R.beforeConfirm={aAllowsB:await A.evaluate(u=>{ return MynaFamily.friendsLoad().then(()=>MynaFamily.allowedFam(u)); },ub), bSeesKids:await B.evaluate(()=>MynaFamily.friends().some(f=>(f.kids||[]).length))};
 // C versucht denselben Code → abgewiesen
 await parents(C); await C.waitForSelector('[data-fr] [data-k=fcode]'); await C.fill('[data-fr] [data-k=fcode]',code); await C.click('[data-fr] [data-enter]'); await C.waitForTimeout(800); R.cRejected=await C.$eval('[data-fr] [data-fe]',e=>e.textContent);
 R.aAllowsC=await A.evaluate(u=>MynaFamily.allowedFam(u),uc);
 // A bestätigt
 await parents(A); await A.waitForSelector('[data-fr] [data-ok]'); R.reqText=await A.$eval('[data-fr] .myna-card',e=>e.innerText.replace(/\s+/g,' ')); await A.click('[data-fr] [data-ok]'); await A.waitForTimeout(1200);
 await B.evaluate(()=>MynaFamily.friendsLoad()); await B.waitForTimeout(1200); await A.evaluate(()=>MynaFamily.friendsLoad()); await A.waitForTimeout(800);
 R.afterConfirm={aAllowsB:await A.evaluate(u=>MynaFamily.allowedFam(u),ub), bAllowsA:await B.evaluate(u=>MynaFamily.allowedFam(u),ua),
   bSees:await B.evaluate(()=>MynaFamily.friends().map(f=>f.status+':'+(f.kids||[]).map(k=>k.n).join(','))), aSees:await A.evaluate(()=>MynaFamily.friends().map(f=>f.status+':'+(f.kids||[]).map(k=>k.n).join(',')))};
 R.codeGone=!(await dbOp({op:'get',p:'links/'+code}));
 // B: «Zusammen spielen» zeigt Familie A mit Ryan
 await close(B); await B.evaluate(()=>{ MynaFamily.beforeBlockWorld(); }); await B.waitForSelector('[data-c="duo"]'); await B.click('[data-c="duo"]'); await B.waitForSelector('[data-inv]',{timeout:8000}); R.playList=await B.$eval('.myna-ov:last-child',e=>e.innerText.replace(/\s+/g,' ').slice(0,160));
 await B.screenshot({path:'/tmp/fg/freunde-zusammen.png'});
 await B.click('[data-inv]'); await B.waitForTimeout(800); await close(B);
 await close(A); await A.evaluate(()=>MynaFamily.friendsLoad()); await A.waitForTimeout(800); R.inviteAtA=await A.$eval('.myna-ov:last-child',e=>e.innerText.replace(/\s+/g,' ').slice(0,80)).catch(()=>null);
 // A entfernt B → sofort
 const roomBefore=await A.evaluate(()=>localStorage.getItem('luno.fam.room')); await parents(A); await A.waitForSelector('[data-fr] [data-rm]'); await A.click('[data-fr] [data-rm]'); await A.waitForTimeout(1200);
 R.afterRemove={aAllowsB:await A.evaluate(u=>MynaFamily.allowedFam(u),ub), roomChanged:roomBefore!==(await A.evaluate(()=>localStorage.getItem('luno.fam.room'))), bList:await B.evaluate(()=>MynaFamily.friendsLoad().then(l=>l.length))};
 console.log(JSON.stringify(R,null,1)); console.log('Fehler:',errs); await b.close(); })();
