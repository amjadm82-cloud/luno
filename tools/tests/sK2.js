const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[], ext=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>{ ext.push(r.request().url()); r.abort(); }); // offline: nur App-Dateien
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9}));
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async()=>{},stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 console.log('store mode', await p.evaluate(()=>window.MYNA_STORE), 'lang', await p.evaluate(()=>I18N.lang));
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 console.log('Block-Welt offline geladen: ja');
 await p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(600); const y=await p.$('.rg-micask .yes'); if(y) await y.dispatchEvent('pointerdown');
 await p.waitForSelector('.rg-mhelp',{timeout:20000}); console.log('Hilfe bei verweigertem Mikrofon:', (await p.$eval('.rg-mhelp',e=>e.innerText)).split('\n').slice(0,2).join(' / '));
 const nb=await p.$$('.rg-mhelp button'); for(const x of nb){ if(/Ohne Mikrofon/.test(await x.innerText())){ await x.dispatchEvent('pointerdown'); } } await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForSelector('.rg-said',{timeout:10000}); console.log('Tippen statt Sprechen: ja');
 console.log('externe Anfragen (blockiert):',[...new Set(ext.map(u=>u.split('/').slice(0,3).join('/')))]); console.log(errs); await b.close(); })();
