const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.__said=[];
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async o=>{ window.__said.push([Math.round(performance.now()/100)/10,o.text]); await new Promise(r=>setTimeout(r,300)); },stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 await p.evaluate(()=>window.__said.length=0); const t0=await p.evaluate(()=>performance.now()/1000);
 console.log('Wort:', await p.evaluate(()=>window.__rg.word), '| HUD:', await p.$eval('#rg-word',e=>e.innerText.replace(/\n/g,' ')), '| Klassen:', await p.$$eval('#rg-word span',a=>a.map(x=>x.className).join(',')));
 await p.waitForTimeout(36000);
 const said=await p.evaluate(()=>window.__said); console.log('Gesprochen in 36 s ohne Finden:'); said.forEach(x=>console.log('  ',(x[0]-t0).toFixed(1),x[1]));
 await p.evaluate(()=>window.__said.length=0); await p.evaluate(()=>document.querySelector('#rg-hear').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(800); console.log('Nochmal hören:', JSON.stringify(await p.evaluate(()=>window.__said.map(x=>x[1]))));
 // richtigen Buchstaben einsammeln
 await p.evaluate(()=>{ window.__said.length=0; const S=window.__rg; const nd=S.word[S.idx]; const l=S.letters.find(q=>q.ch===nd); S.player.position.set(l.m.position.x,0,l.m.position.z); });
 await p.waitForTimeout(1500); console.log('Nach Fund:', await p.$eval('#rg-word',e=>e.innerText.replace(/\n/g,' ')), JSON.stringify(await p.evaluate(()=>window.__said.map(x=>x[1]))));
 console.log('errors',errs); await b.close(); })();
