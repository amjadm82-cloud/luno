const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.__said=[];
  window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{App:{addListener:()=>{}},
   SpeechRecognition:{checkPermissions:async()=>({speechRecognition:'denied'}),requestPermissions:async()=>({speechRecognition:'denied'}),start:async()=>({matches:[]}),stop:async()=>{}},
   TextToSpeech:{speak:async o=>{ window.__said.push(o.text); await new Promise(r=>setTimeout(r,150)); },stop:async()=>{}}}}; });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8807/'); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.click('[data-c="solo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="3"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day');
 console.log('Knopf:', await p.$eval('#rg-sword',e=>e.innerText.replace(/\n/g,' ')), '| Info:', await p.$eval('#rg-info',e=>e.innerText));
 // falscher Buchstabe = stolpern, 1 Stern
 const h0=await p.evaluate(()=>window.__rg.hearts); await p.evaluate(()=>{ const S=window.__rg; const nd=S.word[S.idx]; const ch=nd==='Q'?'X':'Q'; S.spawnLetter(ch); const l=S.letters.find(q=>q.ch===ch); S.player.position.set(l.m.position.x,0,l.m.position.z); }); await p.waitForTimeout(800);
 console.log('Stolpern: Sterne', h0,'→',await p.evaluate(()=>window.__rg.hearts),'stumbleT>0', await p.evaluate(()=>window.__rg.stumbleT>0));
 // leerer Balken = Snack-Pause, kein Teleport, kein Sternverlust
 const pos0=await p.evaluate(()=>[window.__rg.player.position.x,window.__rg.player.position.z]); const h1=await p.evaluate(()=>window.__rg.hearts);
 await p.evaluate(()=>{ window.__rg.food=0; }); await p.waitForTimeout(1200); console.log('Snack-Pause:', await p.evaluate(()=>document.querySelector('.rg-sleep')&&document.querySelector('.rg-sleep').innerText));
 await p.screenshot({path:'/tmp/fg/n_snack.png'});
 await p.waitForTimeout(5000); const pos1=await p.evaluate(()=>[window.__rg.player.position.x,window.__rg.player.position.z]);
 console.log('nach Pause: Sterne',h1,'→',await p.evaluate(()=>window.__rg.hearts),'Essen',await p.evaluate(()=>Math.round(window.__rg.food)),'Position gleich', Math.hypot(pos0[0]-pos1[0],pos0[1]-pos1[1])<1);
 // Nacht
 await p.evaluate(()=>window.__rg.setPhase('night')); await p.waitForTimeout(4000);
 console.log('Nacht: Diebe', await p.evaluate(()=>window.__rg.monsters.map(m=>m.name).join(',')), '| Wort', await p.evaluate(()=>window.__rg.word), '| Banner', (await p.$eval('#rg-banner',e=>e.innerText)).replace(/\n/g,' ').slice(0,120));
 await p.screenshot({path:'/tmp/fg/n_night.png'});
 // einen Buchstaben sammeln, dann Dieb ran
 await p.evaluate(()=>{ const S=window.__rg; const nd=S.word[S.idx]; let l=S.letters.find(q=>q.ch===nd&&q.by<2); if(!l){ S.spawnLetter(nd,'free'); l=S.letters.filter(q=>q.ch===nd).pop(); } S.player.position.set(l.m.position.x,l.by>2?7:0,l.m.position.z); }); await p.waitForTimeout(800);
 const idx1=await p.evaluate(()=>window.__rg.idx);
 await p.evaluate(()=>{ const S=window.__rg; const m=S.monsters[0]; m.cool=0; m.g.position.set(S.player.position.x+.5,m.g.position.y,S.player.position.z+.5); }); await p.waitForTimeout(800);
 const st=await p.evaluate(()=>({idx:window.__rg.idx,carry:window.__rg.monsters.map(m=>m.carry).join('|')})); console.log('Dieb schnappt: idx',idx1,'→',st.idx,'trägt',st.carry);
 await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/fg/n_thief.png'});
 // Fangen-Knopf in der Nähe
 await p.evaluate(()=>{ const S=window.__rg; const m=S.monsters.find(q=>q.carry); S.player.position.set(m.g.position.x-2,0,m.g.position.z); document.querySelector('#rg-sword').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }); await p.waitForTimeout(600);
 console.log('Nach Fangen: trägt', await p.evaluate(()=>window.__rg.monsters.map(m=>m.carry||'-').join('|')), 'Buchstaben-Mesh in der Nähe:', await p.evaluate(()=>{ const S=window.__rg; return S.letters.filter(l=>Math.hypot(l.m.position.x-S.player.position.x,l.m.position.z-S.player.position.z)<4).map(l=>l.ch).join(','); }), '| Banner', (await p.$eval('#rg-banner',e=>e.innerText)).replace(/\n/g,' '));
 const said=await p.evaluate(()=>window.__said.join(' || ')); console.log('Gewalt-Wörter gesagt:', /monster|boss|schwert|kämpf|besieg|angriff|achtung/i.test(said));
 console.log('errors',errs); await b.close(); })();
