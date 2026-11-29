const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); localStorage.setItem('luno.rg.figur',JSON.stringify({fig:'b_fussball'})); window.__said=[];
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async o=>{ window.__said.push(o.text); await new Promise(r=>setTimeout(r,100)); },stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 const t0=await p.evaluate(()=>window.__rg.taler);
 // zum Schild laufen → Knopf «Rennen»
 await p.evaluate(()=>{ window.__rg.player.position.set(-9,0,-4.2); }); await p.waitForTimeout(800); console.log('Schild-Knopf:', await p.$eval('#rg-site',e=>e.hidden?'(versteckt)':e.textContent));
 await p.evaluate(()=>document.querySelector('#rg-site').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForSelector('.rc [data-go]',{timeout:10000});
 console.log('Autos zur Wahl:', await p.$$eval('.rc [data-c]',a=>a.map(x=>x.textContent).join(' | ')));
 await p.click('.rc [data-go]'); await p.waitForFunction(()=>window.Rennen&&Rennen.dbg()&&Rennen.dbg().phase==='race',null,{timeout:20000});
 console.log('Countdown gesagt:', await p.evaluate(()=>window.__said.filter(x=>/^[123]$|Los/.test(x)).join(',')));
 await p.screenshot({path:'/tmp/fg/r_start.png'});
 await p.waitForTimeout(3000); const D=()=>p.evaluate(()=>{ const d=Rennen.dbg(); return {s:+d.me.s.toFixed(1),vel:+d.me.vel.toFixed(1),x:+d.me.x.toFixed(2),word:d.word.w,idx:d.idx,ai:d.ai.map(c=>+c.s.toFixed(1)),L:Math.round(d.L)}; });
 console.log('fährt:', JSON.stringify(await D()));
 // lenken rechts
 await p.evaluate(()=>document.querySelector('.rc [data-r]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(1500); await p.evaluate(()=>document.querySelector('.rc [data-r]').dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
 console.log('nach rechts lenken x:', (await D()).x);
 // richtiges Tor
 await p.evaluate(()=>{ const d=Rennen.dbg(); const G=d.GATES[1]; const need=d.word.w[d.idx]; const lane=G.letters.indexOf(need); d.me.x=(lane-1)*3; d.me.s=G.s-6; });
 await p.waitForTimeout(2500); const g1=await D(); console.log('nach Tor: idx',g1.idx,'Wort',g1.word);
 await p.screenshot({path:'/tmp/fg/r_gate.png'});
 // Turbo ohne Mikrofon → Prüf-Aufgabe
 await p.evaluate(()=>document.querySelector('.rc [data-mic]').click()); await p.waitForSelector('.pf-ov',{timeout:5000}); console.log('Turbo-Prüfaufgabe:', await p.$eval('.pf-q',e=>e.textContent));
 await p.evaluate(()=>{ const box=document.querySelector('.pf-box'); const cs=[...box.querySelectorAll('.pf-c')]; const w=box.querySelector('.pf-w'); if(cs.length){ const e=WL.LERNPLAN.eintraege.find(x=>x.w.toLowerCase()===w.textContent.toLowerCase()); (cs.find(c=>e&&c.textContent===e.bild)||cs[0]).click(); } else { const want=w.textContent.replace(/[.!?,]/g,''); for(const part of [...want]){ const b=[...box.querySelectorAll('.pf-t:not(.used)')].find(x=>x.textContent.toLowerCase()===part.toLowerCase()); b&&b.click(); } } });
 await p.waitForTimeout(1500); console.log('Turbo aktiv:', await p.evaluate(()=>!document.querySelector('.rc [data-turbo]').hidden));
 // Ziel
 await p.evaluate(()=>{ const d=Rennen.dbg(); d.me.s=d.END-3; }); await p.waitForSelector('.rc [data-back]',{timeout:15000}); await p.waitForTimeout(1500);
 console.log('Podest:', await p.$eval('.rc .panel h2',e=>e.textContent), '|', await p.$eval('.rc .panel .sub',e=>e.textContent));
 await p.screenshot({path:'/tmp/fg/r_podium.png'});
 await p.click('.rc [data-back]'); await p.waitForTimeout(1500);
 console.log('zurück: Rennen aktiv', await p.evaluate(()=>Rennen.active()), 'Welt sichtbar', await p.evaluate(()=>document.querySelector('#rg-word').closest('[style*="hidden"]')===null), 'pausiert', await p.evaluate(()=>!!window.__rg.paused), 'Taler', t0,'→',await p.evaluate(()=>window.__rg.taler), 'Position', await p.evaluate(()=>[Math.round(window.__rg.player.position.x),Math.round(window.__rg.player.position.z)]));
 console.log('errors',errs); await b.close(); })();
