// Gesamtauftrag Teil 2: Myna redet mit dem Kind – Startfrage mit Namen, Befehle führen ins richtige Spiel, feste Antworten, unbekannte Frage freundlich, kein Internet (Flugmodus)
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true}); const ext=[]; const R={};
 await ctx.route('**/*',r=>{ const u=r.request().url(); if(/^http:\/\/127\.0\.0\.1/.test(u)||u.startsWith('data:')||u.startsWith('blob:')) return r.continue(); ext.push(u); return r.abort(); });
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({name:'Ryan',auto:false})); localStorage.setItem('luno.gespraech.unbekannt','0');
   class FakeSR{ start(){ setTimeout(()=>{ this.onstart&&this.onstart(); const w=window.__say; if(w){ const r=[[{transcript:w}]]; r[0].isFinal=true; this.onresult&&this.onresult({results:r}); } this.onend&&this.onend(); },250); } stop(){} abort(){} }
   window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR; });
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 const home=async()=>{ await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500); await p.evaluate(()=>setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300)); };
 const sag=async t=>{ await p.evaluate(t=>{ window.__say=t; },t); await p.click('#mic'); await p.waitForTimeout(1200); return p.evaluate(()=>({m:window.__mynaLast,a:window.__mynaAnswer,bubble:document.querySelector('#bubble').innerText})); };
 await home(); R.start=await p.$eval('#bubble',e=>e.innerText);
 R.taler=await sag('Wie viele Taler habe ich?'); R.witz=await sag('Erzähl mir einen Witz'); R.name=await sag('Wie heisst du?');
 R.unbekannt=await sag('Warum ist der Himmel in der Nacht schwarz?'); R.zaehler=await p.evaluate(()=>localStorage.getItem('luno.gespraech.unbekannt'));
 R.laender=await sag('Ich will Länder spielen'); await p.waitForTimeout(3500); R.laenderOffen=!!(await p.$('.ld-lv'));
 await home(); R.ballons=await sag('Ballons'); await p.waitForTimeout(3500); R.ballonsOffen=await p.evaluate(()=>!document.querySelector('#fly')?.hidden);
 // Ins Rennen: Block-Welt startet, Myna bringt das Kind zum Rennen
 await home(); R.rennen=await sag('Ich will Rennen fahren'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:40000}); R.ziel=await p.evaluate(()=>window.__rgZiel);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000}); await p.waitForTimeout(2500); R.rennenAuswahl=await p.evaluate(()=>!!document.querySelector('.rn-ov,.rn-pick,.rn-choose')||(window.Rennen&&Rennen.active&&Rennen.active())||document.body.innerText.includes('Strecke'));
 await p.evaluate(()=>{ document.querySelectorAll('.rn-ov,.rn-pick,.rn-choose').forEach(e=>e.remove()); const S=window.__rg; S.paused=false; });
 // Myna-Knopf im Spiel
 const chat=async t=>{ await p.evaluate(t=>{ window.__mynaSay=t; },t); await p.evaluate(()=>document.querySelector('#rg-myna').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(700); return p.evaluate(()=>({m:window.__rg.lastChat,a:window.__rg.lastAnswer})); };
 R.weltTaler=await chat('Wie viele Taler habe ich'); R.talerWert=await p.evaluate(()=>window.__rg.taler);
 R.kaufen=await chat('Was kann ich kaufen?'); R.wo=await chat('Wo ist das Autohaus?'); R.pfeil=await p.evaluate(()=>!!window.__rg.guide);
 R.nochmal=await chat('Sag das Wort nochmal'); R.spiel=await chat('Wie geht das Spiel?'); R.wunsch=await chat('Ich will einen Wunsch'); await p.waitForTimeout(1500); await p.evaluate(()=>document.querySelectorAll('.ws-ov').forEach(e=>{ const x=e.querySelector('[data-x]'); x?x.click():e.remove(); }));
 R.unbekanntWelt=await chat('Wie alt ist der Mond'); R.nichts=await chat('');
 R.externeAnfragen=ext.length; R.ext=ext.slice(0,3); R.errs=errs.slice(0,3);
 console.log(JSON.stringify(R,null,0)); await b.close(); })();
