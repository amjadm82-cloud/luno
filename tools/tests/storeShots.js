// Store-Screenshots aus der echten App: node storeShots.js <gerät> <sprache>   (Rohbilder → /home/claude/work/raw2/)
// Geräte: iphone69 iphone65 ipad13 aphone atab7 atab10 · Szenen: 1 Block-Welt · 2 Länder-Spiel · 3 Buchstaben · 4 Wunsch-Stern · 5 Elternbereich · paywall
// Vorbereitung: Web-Server 8805, mockfb_srv.js (9100) frisch, peer-srv (9000)
const { chromium } = require('playwright'); const fs=require('fs');
const DEV={iphone69:{w:956,h:440,s:3,os:'ios'},iphone65:{w:926,h:428,s:3,os:'ios'},ipad13:{w:1376,h:1032,s:2,os:'ios'},aphone:{w:960,h:540,s:2,os:'android'},atab7:{w:960,h:600,s:2,os:'android'},atab10:{w:1280,h:800,s:2,os:'android'}};
const OUT='/home/claude/work/raw2'; fs.mkdirSync(OUT,{recursive:true});
(async()=>{ const [dev,lang]=process.argv.slice(2); const D=DEV[dev]; const only=process.env.ONLY?process.env.ONLY.split(','):null;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}); const errs=[]; const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8');
 const mk=async(sub)=>{ const ctx=await b.newContext({viewport:{width:D.w,height:D.h},deviceScaleFactor:D.s,permissions:['microphone'],hasTouch:true,isMobile:true,locale:lang==='de'?'de-CH':'en-GB'});
  await ctx.route('**/myna-config.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x',appId:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.addInitScript(([os,sub,lang])=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({auto:false,name:lang==='de'?'Lina':'Mia',age:6}));
   localStorage.setItem('luno.rg.figur2',JSON.stringify({fig:'fussball',nr:7})); if(sub) localStorage.setItem('mockProd','mynalingua_family_yearly'); window.confirm=()=>true;
   window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false};
   const prods=['mynalingua_family_monthly','mynalingua_family_yearly'], price={family_monthly:'CHF 10.00',family_yearly:'CHF 60.00'};
   const ci=()=>{ const p=localStorage.getItem('mockProd'); return {entitlements:{active:p?{premium:{expirationDate:'2027-12-31',productIdentifier:p}}:{}}}; };
   window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>os,Plugins:{App:{addListener:()=>{}},Browser:{open:async()=>{}},
    Purchases:{configure:async()=>{},getCustomerInfo:async()=>({customerInfo:ci()}),logIn:async()=>({customerInfo:ci()}),logOut:async()=>{},
     getOfferings:async()=>({current:{availablePackages:prods.map(id=>({identifier:id,packageType:/yearly/.test(id)?'ANNUAL':'MONTHLY',product:{identifier:id,priceString:price[id.replace('mynalingua_','')]}}))}}),
     purchasePackage:async()=>({customerInfo:ci()}),restorePurchases:async()=>({customerInfo:ci()})}}};
   window.__mode='right';
   class FakeSR{ start(){ setTimeout(()=>{ const S=window.__rg, t=S&&S.talk; let w='hallo'; if(window.__say!=null) w=window.__say; else if(t) w=t.letter?t.text.toLowerCase():'das ist '+t.text.toLowerCase();
     const r=[[{transcript:w}]]; r[0].isFinal=true; this.onstart&&this.onstart(); this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },window.__srDelay||400); } stop(){} abort(){} }
   window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR; speechSynthesis.speak=u=>setTimeout(()=>{ try{ u.onstart&&u.onstart(); u.onend&&u.onend(); }catch(e){} },120);
   setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),400); },[D.os,sub,lang]);
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8805/?lang='+lang); await p.waitForTimeout(1500); return p; };
 const shot=async(p,n)=>{ await p.screenshot({path:`${OUT}/${dev}_${lang}_${n}.png`}); console.log('✓',dev,lang,n); };
 const want=n=>!only||only.includes(String(n));
 const tap=(p,s)=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 const hideHud=p=>p.addStyleTag({content:'#rg-banner,.rg-banner,.rg-coin,.rg-toast{display:none!important}'});
 const blockWelt=async p=>{ await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); const solo=await p.waitForSelector('[data-c="solo"]',{timeout:8000}).catch(()=>null); if(solo) await solo.click();
  await p.waitForSelector('.rg-pick button[data-m="5"]',{timeout:60000}); await tap(p,'.rg-pick button[data-m="5"]'); await p.waitForFunction(()=>window.__rg.phase==='day'&&window.__rg.word,null,{timeout:30000}); await hideHud(p);
  await p.evaluate(()=>{ window.__rg.mic='ok'; localStorage.setItem('luno.rg.mic','1'); }); };
 const talk=async(p)=>{ await tap(p,'#rg-mic'); for(let i=0;i<30;i++){ await p.waitForTimeout(250); const ask=await p.$('.rg-micask .yes'); if(ask) await ask.dispatchEvent('pointerdown'); if(await p.evaluate(()=>!!window.__rg.talk)) break; } };
 try{
 // 1 Block-Welt: Wort sprechen
 if(want(1)){ const p=await mk(true); await blockWelt(p); await p.evaluate(lang=>{ const S=window.__rg; S.earnTaler&&S.earnTaler(260); S.player.position.set(-2,0,-6); S.yaw=Math.PI*1.15; window.__srDelay=20000; S.forceTalk={text:lang==='de'?'HUND':'DOG',letter:false,emoji:'🐶'}; },lang);
  await p.waitForTimeout(1500); await talk(p); await p.waitForTimeout(2500); await shot(p,1); await p.context().close(); }
 // 2 Länder-Spiel
 if(want(2)){ const p=await mk(true); await p.click('#home-games [data-game=laender]'); await p.waitForSelector('.ld-lv'); await p.click('.ld-lv[data-n="1"]'); await p.waitForTimeout(2500); await shot(p,2); await p.context().close(); }
 // 3 Buchstaben (Ballons)
 if(want(3)){ const p=await mk(true); await p.evaluate(()=>document.querySelector('#home-games [data-game="ballons"]').click()); await p.waitForTimeout(900); const c=await p.$('#choices .choice'); if(c) await c.click(); await p.waitForTimeout(29000); await shot(p,3); await p.context().close(); }
 // 4 Wunsch-Stern
 if(want(4)){ const p=await mk(true); await blockWelt(p); await p.evaluate(lang=>{ const S=window.__rg; S.player.position.set(-2,0,-6); S.yaw=Math.PI*1.15; S.forceTalk={text:lang==='de'?'hund':'dog',id:'X1',letter:false,emoji:'🐶',wish:true}; },lang);
  await talk(p); await p.waitForSelector('.ws-ov',{timeout:30000}); await p.waitForTimeout(1800); await shot(p,4); await p.context().close(); }
 // 5 Elternbereich + Kaufseite
 if(want(5)||want('paywall')){ const p=await mk(false);
  const solve=async()=>{ const q=await p.$eval('.myna-q',e=>e.innerText); let a; const m=q.match(/(\d+)\s*×\s*(\d+)/); if(m) a=String(+m[1]*+m[2]); else { const W={null:0,eins:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9,zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9}; a=q.split('\n').pop().split('–').map(x=>W[x.trim().toLowerCase()]).join(''); }
   for(const c of a) await p.click(`.myna-pad button[data-n="${c}"]`); await p.click('.myna-pad button[data-n="ok"]'); await p.waitForTimeout(500); };
  const parents=async()=>{ await p.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove())); await p.click('#btn-parents'); await p.waitForSelector('.myna-q'); await solve(); await p.waitForSelector('[data-acc]'); };
  await parents(); await p.fill('[data-k=email]','familie@beispiel.ch'); await p.fill('[data-k=pw]','Beispiel123'); await p.click('[data-new]'); await p.waitForSelector('.myna-code',{timeout:15000});
  await parents(); const e=await p.$('[data-edit="0"]'); if(e){ await e.click(); await p.fill('[data-k=n]',lang==='de'?'Lina':'Mia'); await p.click('[data-save]'); await p.waitForTimeout(300); }
  const a=await p.$('[data-add]'); if(a){ await a.click(); await p.fill('[data-k=n]',lang==='de'?'Noah':'Leo'); await p.click('[data-save]'); await p.waitForTimeout(500); }
  await parents(); await p.waitForTimeout(2600); await p.evaluate(()=>{ const ov=document.querySelector('.myna-ov:last-child'); const h=[...ov.querySelectorAll('h3,h4,b,strong,div')].find(e=>/^\W*(Kinderprofile|Child profiles|Children)/i.test(e.textContent.trim())&&e.children.length<3); if(h) h.scrollIntoView({block:'start'}); });
  if(want(5)) await shot(p,5);
  if(want('paywall')){ await p.click('[data-sub]'); await p.waitForSelector('.myna-tier'); await p.waitForTimeout(800); await p.evaluate(()=>{ const t=document.querySelector('.myna-tier'); if(t) t.scrollIntoView({block:'center'}); }); await p.waitForTimeout(300); await shot(p,'paywall'); }
  await p.context().close(); }
 }catch(e){ console.log('FEHLER',dev,lang,e.message.slice(0,300)); }
 console.log('fertig',dev,lang,JSON.stringify(errs.slice(0,3))); await b.close(); })();
