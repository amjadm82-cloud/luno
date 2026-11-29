const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:800,height:560},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); localStorage.setItem('luno.rg.figur',JSON.stringify({fig:'m_fussball'})); localStorage.setItem('luno.rg.cars',JSON.stringify(['kart','blitz','strand']));
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},TextToSpeech:{speak:async()=>{},stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 const cars=['kart','blitz','strand','buggy','kart']; let i=0;
 for(const t of (process.argv[2]||'wueste').split(',')){ const t0=Date.now();
  await p.evaluate(()=>{ window.__rg.startRace(); }); await p.waitForSelector('.rc [data-go]'); if(i===0) console.log('Autos:', await p.$$eval('.rc [data-c]',a=>a.map(x=>x.textContent).join(' | '),), '| Strecken:', await p.$$eval('.rc [data-t]',a=>a.map(x=>x.textContent).join(' | ')));
  await p.click('.rc [data-c="'+cars[i++]+'"]'); await p.click('.rc [data-t="'+t+'"]'); await p.click('.rc [data-go]');
  await p.waitForFunction(()=>Rennen.dbg()&&Rennen.dbg().phase==='race',null,{timeout:30000}); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/fg/t_'+t+'.png'});
  await p.click('.rc [data-x]'); await p.waitForTimeout(800); console.log(t,'ok',Math.round((Date.now()-t0)/1000),'s'); }
 console.log('errors',errs); await b.close(); })();
