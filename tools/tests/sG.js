const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[]; const lang=process.argv[2]||'de';
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true,deviceScaleFactor:1.5}); await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('C '+m.text()); });
 await p.goto('http://127.0.0.1:8805/?lang='+lang); await p.waitForTimeout(1200);
 const solve=async()=>{ const q=await p.$eval('.myna-q',e=>e.innerText); let a; const m=q.match(/(\d+)\s*×\s*(\d+)/); if(m) a=String(+m[1]*+m[2]); else { const W={null:0,eins:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9,zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9}; a=q.split('\n').pop().split('–').map(x=>W[x.trim()]).join(''); }
   for(const c of a) await p.click(`.myna-pad button[data-n="${c}"]`); await p.click('.myna-pad button[data-n="ok"]'); };
 await p.click('#btn-parents'); await p.waitForSelector('.myna-q'); await p.screenshot({path:`g_gate_${lang}.png`});
 // falsch probieren
 await p.click('.myna-pad button[data-n="1"]'); await p.click('.myna-pad button[data-n="ok"]'); console.log('wrong msg', await p.$eval('.myna-err',e=>e.textContent));
 await solve(); await p.waitForTimeout(400); console.log('parents open', !!await p.$('.myna-box h2')); await p.screenshot({path:`g_parents_${lang}.png`,fullPage:true});
 await p.click('[data-add]'); await p.fill('[data-k=n]','Adam'); await p.click('[data-a="🐼"]'); await p.click('[data-save]'); await p.waitForTimeout(300);
 console.log('profiles', await p.evaluate(()=>JSON.parse(localStorage.getItem('luno.profiles')).map(x=>x.name+x.avatar+x.id)));
 await p.click('.myna-x'); await p.click('#kid-pill'); await p.waitForSelector('.myna-kid'); await p.screenshot({path:`g_kids_${lang}.png`});
 await p.click('.myna-kid:nth-child(2)'); await p.waitForTimeout(1500); console.log('active', await p.evaluate(()=>localStorage.getItem('luno.profile')), await p.$eval('#kid-pill',e=>e.textContent));
 await p.evaluate(()=>document.querySelector('#btn-games').click()); await p.waitForTimeout(300); console.log('locks', await p.$$eval('.game .myna-lock',l=>l.length)); await p.screenshot({path:`g_games_${lang}.png`});
 await p.evaluate(()=>document.querySelector('.game[data-game="rennen"]').click()); await p.waitForTimeout(400); await p.screenshot({path:`g_ask_${lang}.png`}); console.log('ask', await p.$eval('.myna-box h2',e=>e.textContent));
 await p.click('[data-go]'); await p.waitForSelector('.myna-q'); await solve(); await p.waitForTimeout(500); await p.screenshot({path:`g_paywall_${lang}.png`,fullPage:true}); console.log('paywall', await p.$eval('.myna-box h2',e=>e.textContent));
 await p.click('.myna-plan.best'); console.log('buy web msg', await p.$eval('.myna-err',e=>e.textContent));
 await p.click('.myna-x'); await p.evaluate(()=>document.querySelector('#btn-games').click()); await p.evaluate(()=>document.querySelector('.game[data-game="ryan"]').click()); await p.waitForTimeout(500);
 console.log('ryan trial →', await p.$eval('.myna-box h2',e=>e.textContent).catch(()=>'none')); await p.screenshot({path:`g_bw_${lang}.png`});
 console.log(errs); await b.close(); })();
