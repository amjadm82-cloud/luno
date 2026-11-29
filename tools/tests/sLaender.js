// Teil C: Länder-Spiel offline (alle Anfragen ausser localhost blockiert = Flugmodus), Stufen, Flaggen, eigene Karte; KI-Spiele/Schlüssel weg
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1180,height:820}}); const ext=[];
 await ctx.route('**/*',r=>{ const u=r.request().url(); if(/^http:\/\/127\.0\.0\.1/.test(u)) return r.continue(); ext.push(u); return r.abort(); });
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({name:'Ryan',akey:'sk-ant-alt',pkey:'x'})); localStorage.setItem('luno.facts','["a"]'); });
 await p.goto('http://127.0.0.1:8805/?lang='+(process.env.LG||'de')); await p.waitForTimeout(1500); const R={};
 R.cfgAfter=await p.evaluate(()=>localStorage.getItem('luno.cfg')); R.factsGone=await p.evaluate(()=>localStorage.getItem('luno.facts')===null);
 R.home=await p.$$eval('#home-games [data-game]',x=>x.map(e=>e.dataset.game)); R.homeVisible=await p.$eval('#home-games',e=>!e.hidden&&getComputedStyle(e).display!=='none');
 R.games=await p.$$eval('#dlg-games [data-game]',x=>x.map(e=>e.dataset.game)); R.typeForm=!!(await p.$('#type-form')); R.keyFields=await p.$$eval('input[type=password]',x=>x.length);
 R.parentsText=(await p.$eval('#dlg-parents',e=>e.textContent)).match(/Schlüssel|Anthropic|Pixabay|Gemini|OpenAI|ElevenLabs/g);
 await p.click('#home-games [data-game=laender]'); await p.waitForSelector('.ld-lv'); R.levels=await p.$$eval('.ld-lv',x=>x.map(e=>e.innerText.replace(/\s+/g,' ')+(e.disabled?' [zu]':'')));
 await p.screenshot({path:'/tmp/fg/laender-stufen.png'});
 await p.click('.ld-lv[data-n="1"]'); let right=0;
 for(let i=0;i<10;i++){ await p.waitForSelector('.ld-yes'); const flag=await p.$eval('.ld-flag',e=>e.src.split('/').pop()); const ask=await p.$eval('.ld-ask b',e=>e.textContent);
   const L=await p.evaluate(()=>window.__ld.load()); const land=L.laender.find(c=>c.iso+'.svg'===flag); const truth=(process.env.LG==='en'?land.sayEn:land.sayDe)===ask;
   await p.click(truth?'.ld-yes':'.ld-no'); await p.waitForSelector('.ld-next'); await p.waitForTimeout(250);
   if(i===0){ R.flagLoaded=await p.$eval('.ld-flag',e=>e.naturalWidth>0); R.mapHit=await p.$eval('#ld-map svg .hit',e=>e.id).catch(()=>null); R.fb=await p.$eval('.lr-fb',e=>e.innerText.split('\n').slice(0,2).join(' | ')); await p.screenshot({path:'/tmp/fg/laender-karte.png'}); }
   right++; await p.click('.ld-next'); }
 await p.waitForSelector('#fly-end:not([hidden])'); R.end=await p.$eval('#fly-endtxt',e=>e.textContent);
 R.ok=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('luno.laender.ok')||'{}')).length); R.stufe2offen=await p.evaluate(()=>window.__ld.offen(2));
 R.missingVoice=await p.evaluate(()=>(window.MYNA_TTS_MISSING||[]).map(m=>m.text)); R.externalRequests=ext.filter(u=>!/fonts\.(googleapis|gstatic)/.test(u)).slice(0,5);
 console.log(JSON.stringify(R,null,1),errs); await b.close(); })();
