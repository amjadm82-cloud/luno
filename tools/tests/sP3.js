const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9}));
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async()=>{},stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 const mic=()=>p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 await mic(); await p.waitForTimeout(600); const y=await p.$('.rg-micask .yes'); if(y) await y.dispatchEvent('pointerdown');
 await p.waitForSelector('.rg-mhelp',{timeout:20000}); for(const x of await p.$$('.rg-mhelp button')) if(/Ohne Mikrofon/.test(await x.innerText())) await x.dispatchEvent('pointerdown');
 await p.waitForTimeout(300);
 for(let round=0;round<3;round++){
  await mic(); await p.waitForSelector('.pf-ov',{timeout:10000});
  console.log('Runde',round,'Knopf «Ich hab es gesagt» da:', !!(await p.$('.rg-said')), '| Aufgabe:', (await p.$eval('.pf-q',e=>e.innerText)), (await p.$eval('.pf-box',e=>e.innerText)).split('\n').slice(1,2).join(''));
  const t0=await p.evaluate(()=>window.__rg.taler);
  // erst falsch antippen
  const wrongOk=await p.evaluate(()=>{ const box=document.querySelector('.pf-box'); const want=box.querySelector('.pf-w')?.textContent; 
    const btn=[...box.querySelectorAll('.pf-c,.pf-t')]; return btn.length; });
  if(round===2){ // zweimal falsch → keine Taler
    for(let k=0;k<2;k++){ await p.evaluate((k)=>{ const box=document.querySelector('.pf-box'); const bs=[...box.querySelectorAll('.pf-c')]; const w=box.querySelector('.pf-w');
      if(bs[0].classList.contains('l')){ bs[k].click(); return; } const e=WL.LERNPLAN.eintraege.find(x=>x.w===w.textContent); bs.filter(c=>c.textContent!==e.bild)[k%2].click(); },k); await p.waitForTimeout(500); }
  } else {
    await p.evaluate(()=>{ window.__solve=1; });
  }
  await p.waitForTimeout(100);
  if(round<2){ // richtig lösen: richtige Antwort aus Daten ableiten
    await p.evaluate(()=>{ const box=document.querySelector('.pf-box'); const cs=[...box.querySelectorAll('.pf-c')];
      if(cs.length){ const w=box.querySelector('.pf-w'); if(cs[0].classList.contains('l')){ /* Buchstabe: Laut unbekannt → alle probieren */ for(const c of cs){ c.click(); if(c.classList.contains('ok')) break; } }
        else { const pool=(WL.LERNPLAN.eintraege); const e=pool.find(x=>x.w===w.textContent); (cs.find(c=>c.textContent===e.bild)||cs[0]).click(); } }
      else { const want=box.querySelector('.pf-w').textContent.replace(/[.!?,]/g,''); const parts=/\s/.test(want)?want.split(/\s+/):[...want]; for(const part of parts){ const b=[...box.querySelectorAll('.pf-t:not(.used)')].find(x=>x.textContent.toLowerCase()===part.toLowerCase()); b.click(); } } }); }
  await p.waitForSelector('.pf-ov',{state:'detached',timeout:5000}); await p.waitForTimeout(400);
  console.log('   Taler vorher/nachher:', t0, await p.evaluate(()=>window.__rg.taler));
 }
 console.log('errors',errs); await b.close(); })();
