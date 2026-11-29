const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
 await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.__tts=[]; window.__srLang=[];
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:window.__deny?'denied':'granted'}),requestPermissions:async()=>({speechRecognition:window.__deny?'denied':'granted'}),start:async(o)=>{ window.__srLang.push(o.language); await new Promise(r=>setTimeout(r,300)); const t=window.__rg&&window.__rg.talk; return {matches:[t?('das ist '+t.text.toLowerCase()):'Hallo Myna']}; },stop:async()=>{}},
   TextToSpeech:{speak:async(o)=>{ window.__tts.push(o.text+' |'+o.lang); await new Promise(r=>setTimeout(r,150)); },stop:async()=>{}},
   App:{addListener:()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1200);
 await p.click('#mic'); await p.waitForTimeout(1500); console.log('echo bubble', await p.$eval('#bubble',e=>e.textContent), 'tts', await p.evaluate(()=>window.__tts.slice(-2)), 'srLang', await p.evaluate(()=>window.__srLang));
 // Block-Welt alleine, Wort sagen über native Erkennung
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="5"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="5"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 await p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(600);
 const yes=await p.$('.rg-micask .yes'); if(yes) await yes.dispatchEvent('pointerdown');
 await p.waitForFunction(()=>!window.__rg.talk && window.__rg.boost>0,null,{timeout:20000}).catch(()=>{}); console.log('spoken boost', await p.evaluate(()=>window.__rg.boost));
 // Tippen statt Sprechen
 await p.evaluate(()=>{ window.__rg.noMic=true; window.__rg.boost=0; }); await p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 await p.waitForSelector('.rg-said',{timeout:10000}); await p.screenshot({path:'i_tapsay.png'}); await p.evaluate(()=>document.querySelector('.rg-said').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(300);
 console.log('tap boost', await p.evaluate(()=>window.__rg.boost), 'talk', await p.evaluate(()=>!!window.__rg.talk));
 console.log(errs); await b.close(); })();
