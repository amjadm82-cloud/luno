const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1000,height:700},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); localStorage.setItem('luno.rg.figur',JSON.stringify({fig:'b_fussball'}));
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},TextToSpeech:{speak:async()=>{},stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1500);
 console.log('Knopf im Startbildschirm:', await p.$eval('#home-games [data-game="mynalauf"]',e=>e.textContent));
 await p.evaluate(()=>document.querySelector('#home-games [data-game="mynalauf"]').click()); await p.waitForFunction(()=>window.Laeufer&&Laeufer.dbg(),null,{timeout:30000});
 await p.waitForTimeout(3000); const D=()=>p.evaluate(()=>{ const d=Laeufer.dbg(); return {pz:Math.round(d.pz),lane:d.lane,word:d.word.w,idx:d.idx,tal:d.tal,jet:+d.jetT.toFixed(1)}; });
 console.log('läuft:', JSON.stringify(await D())); await p.screenshot({path:'/tmp/fg/l_run.png'});
 await p.evaluate(()=>document.querySelector('.ml [data-l]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(300); console.log('Spur nach links:', (await D()).lane);
 // zum nächsten Tor, richtige Spur
 await p.evaluate(()=>{ const d=Laeufer.dbg(); const g=d.items.find(i=>i.kind==='gate'&&!i.passed&&i.z>d.pz); const need=d.word.w[d.idx]; d.lane=g.letters.indexOf(need); d.pz=g.z-3; });
 await p.waitForTimeout(1500); console.log('nach Tor:', JSON.stringify(await D()));
 // Jetpack
 await p.evaluate(()=>Laeufer.dbg().jet()); await p.waitForTimeout(1500); console.log('Jetpack:', (await D()).jet);
 await p.screenshot({path:'/tmp/fg/l_jet.png'});
 const t0=await p.evaluate(()=>+(localStorage.getItem('luno.rg.taler')||0));
 await p.click('.ml [data-x]'); await p.waitForSelector('.ml [data-fertig]'); await p.click('.ml [data-fertig]'); await p.waitForTimeout(500);
 console.log('beendet; Taler', t0,'→', await p.evaluate(()=>+(localStorage.getItem('luno.rg.taler')||0)), '| aktiv', await p.evaluate(()=>Laeufer.active()));
 console.log('errors',errs); await b.close(); })();
