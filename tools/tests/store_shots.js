// Rohbilder für Store-Screenshots: node store_shots.js <device> <lang>
const { chromium } = require('playwright');
const DEV={iphone:{w:932,h:430,s:3},ipad:{w:1366,h:1024,s:2},aphone:{w:960,h:540,s:2},atab:{w:1280,h:800,s:2}};
(async()=>{ const [dev,lang]=process.argv.slice(2); const D=DEV[dev]; const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}); const errs=[];
 const mk=async(name,room,said)=>{ const ctx=await b.newContext({viewport:{width:D.w,height:D.h},deviceScaleFactor:D.s,permissions:['microphone'],hasTouch:true,isMobile:true,locale:lang==='de'?'de-CH':'en-GB'});
   await ctx.addInitScript(([room,said,name])=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({auto:false})); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9}));
     localStorage.setItem('luno.profiles',JSON.stringify([{id:"",kid:"k1",name:name,avatar:name==="Lina"?"🦊":"🐼"}])); if(room) localStorage.setItem('luno.fam.room',JSON.stringify(room));
     window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; window.__srDelay=400;
     class FakeSR{ start(){ setTimeout(()=>{ this.onstart&&this.onstart(); },50); setTimeout(()=>{ const r=[[{transcript:said}]]; r[0].isFinal=true; this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },window.__srDelay); } stop(){} abort(){} }
     window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR; speechSynthesis.speak=u=>setTimeout(()=>{ try{ u.onstart&&u.onstart(); u.onend&&u.onend(); }catch(e){} },120); },[room,said,name]);
   const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang='+lang); await p.waitForTimeout(1200); return p; };
 const shot=async(p,n)=>{ await p.screenshot({path:`raw/${dev}_${lang}_${n}.png`}); };
 const hide=async p=>p.addStyleTag({content:'#rg-banner,.rg-banner,.rg-coin{display:none!important}'});
 // 1 Myna spricht nach
 { const p=await mk('Lina',null,lang==='de'?'Ich mag Pizza':'I like pizza'); await p.click('#mic'); await p.waitForTimeout(900); await p.evaluate(()=>document.querySelector('#app').classList.remove('happy')); await shot(p,1); await p.context().close(); }
 // 2 Buchstaben-Ballons
 { const p=await mk('Lina',null,'x'); await p.evaluate(()=>{ document.querySelector('#btn-games').click(); document.querySelector('.game[data-game="ballons"]').click(); }); await p.waitForTimeout(700);
   await p.evaluate(()=>document.querySelector('#choices .choice').click()); await p.waitForTimeout(12000); await shot(p,2); await p.context().close(); }
 // 3 Wörter sprechen (Block-Welt) und 4 Autohaus
 { const p=await mk('Lina',null,'x'); await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]');
   await p.waitForSelector('.rg-pick button[data-m="5"]',{timeout:60000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="5"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
   await p.waitForFunction(()=>window.__rg.phase==='day'); await hide(p); await p.evaluate(()=>{ const S=window.__rg; S.earnTaler(340); S.spoken=7; localStorage.setItem('luno.rg.mic','1'); window.__srDelay=9000; S.player.position.set(-2,0,-6); S.yaw=Math.PI*1.15; S.forceTalk={text:WL.RG_WORDS.split(" ")[0].replace(/[^A-Za-zÄÖÜäöüß]/g,"").toUpperCase(),letter:false,emoji:"🐶"}; });
   await p.waitForTimeout(1500); await p.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(600);
   const yes=await p.$('.rg-micask .yes'); if(yes) await yes.dispatchEvent('pointerdown'); await p.waitForTimeout(4800); await shot(p,3);
   await p.evaluate(()=>{ window.__srDelay=300; const S=window.__rg; S.talk=null; document.querySelector('#rg-talk').hidden=true; S.player.position.set(24,0,7.2); S.yaw=Math.PI; S.letters.forEach(l=>l.m.visible=false); }); await p.waitForTimeout(2500); await shot(p,4); await p.context().close(); }
 // 5 Zusammen spielen
 { const room='shot'+dev+lang; const a=await mk('Lina',room,'x'); await a.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await a.click('[data-c="duo"]'); await a.waitForFunction(()=>window.__rg&&window.__rg.net.peer&&window.__rg.net.peer.open,null,{timeout:60000});
   const c=await mk('Adam',room,'x'); await c.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await c.click('[data-c="duo"]'); await c.waitForFunction(()=>window.__rg&&window.__rg.net.connected,null,{timeout:60000});
   await a.bringToFront(); await a.waitForSelector('.rg-pick button[data-m="5"]',{timeout:30000}); await a.evaluate(()=>document.querySelector('.rg-pick button[data-m="5"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
   await c.bringToFront(); await c.waitForSelector('.rg-pick .ok',{timeout:20000}); await c.evaluate(()=>document.querySelector('.rg-pick .ok').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
   await a.bringToFront(); await a.waitForFunction(()=>window.__rg.phase==='day'); await hide(a);
   await c.bringToFront(); await c.evaluate(()=>{ const S=window.__rg; S.player.position.set(1.8,0,1.5); }); await c.waitForTimeout(800);
   await a.bringToFront(); await a.evaluate(()=>{ const S=window.__rg; S.player.position.set(-1.2,0,4.5); S.yaw=Math.PI*1.08; }); await a.waitForTimeout(2500); await shot(a,5); }
 console.log(dev,lang,'fertig',errs.slice(0,3)); await b.close(); })();
