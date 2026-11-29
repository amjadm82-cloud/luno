const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.__said=[];
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async o=>{ window.__said.push(o.text); await new Promise(r=>setTimeout(r,200)); },stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 // Wort mit Laut-Gruppe erzwingen
 await p.evaluate(()=>{ const S=window.__rg; S.word='SCHWESTER'; S.emoji='👧'; S.idx=0; });
 await p.evaluate(()=>{ const S=window.__rg; for(let k=0;k<9;k++){ const nd=S.word[S.idx]; S.spawnLetter&&0; } });
 const hud=()=>p.$$eval('#rg-word span',a=>a.map(x=>x.textContent+':'+x.className[0]).join(' '));
 // HUD neu zeichnen über einen Fund-Zyklus: Buchstaben direkt einsammeln
 const grab=async()=>{ await p.evaluate(()=>{ const S=window.__rg; const nd=S.word[S.idx]; let l=S.letters.find(q=>q.ch===nd); if(!l){ S.spawnLetter(nd); l=S.letters.find(q=>q.ch===nd); } S.player.position.set(l.m.position.x,0,l.m.position.z); }); await p.waitForTimeout(900); };
 await p.evaluate(()=>{ window.__said.length=0; }); await grab(); console.log('nach S:', await hud(), '|', JSON.stringify(await p.evaluate(()=>window.__said)));
 await p.evaluate(()=>{ window.__said.length=0; }); await grab(); console.log('nach SC:', await hud(), '|', JSON.stringify(await p.evaluate(()=>window.__said)));
 for(let k=0;k<6;k++) await grab(); await p.evaluate(()=>{ window.__said.length=0; }); await grab();
 console.log('fertig, warte auf «ganzes Wort» …'); await p.waitForSelector('.pf-ov,.rg-mhelp,.rg-micask',{timeout:15000}); console.log('Danach:', await p.evaluate(()=>[...document.querySelectorAll('.pf-ov,.rg-mhelp,.rg-micask')].map(e=>e.className).join(',')), await p.evaluate(()=>document.querySelector('#rg-banner').innerText.replace(/\n/g,' ')));
 console.log('errors',errs); await b.close(); })();
