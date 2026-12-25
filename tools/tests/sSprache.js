// 1.0.3: Sprachausgabe in allen Spielen prüfen – zählt abgespielte Myna-Dateien und Gerätestimmen-Notfälle je Spiel. node sSprache.js
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}); const R={};
 for(const spiel of ['laender','lese','ballons','flug','karussell','lauf','robo','mynalauf','rennen','ryan']){ const ctx=await b.newContext({viewport:{width:1024,height:768}});
  await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/**', x=>x.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/three/node_modules/three/build/three.min.js','utf8')}));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|cdnjs)/,x=>x.abort());
  await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({auto:false,name:'Ryan',age:7})); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false};
    window.__datei=0; window.__tts=[]; const op=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ if(/^blob:/.test(this.src)) window.__datei++; return op.call(this); };
    const hook=()=>{ const sp=window.speechSynthesis; if(sp&&!sp.__h){ sp.__h=1; const o=sp.speak.bind(sp); sp.speak=u=>{ window.__tts.push(u.text); o(u); }; } }; hook(); setTimeout(hook,500); });
  const p=await ctx.newPage(); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__datei=0; window.__tts=[]; });
  try{ await p.click('#btn-games'); await p.click(`.game[data-game="${spiel}"]`,{timeout:5000}); await p.waitForTimeout(spiel==='ryan'||spiel==='mynalauf'||spiel==='rennen'?12000:7000);
    if(spiel==='ryan'){ await p.evaluate(()=>{ const b=document.querySelector('.rg-pick button[data-m="7"]'); if(b) b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }); await p.waitForTimeout(9000); }
    R[spiel]={dateien:await p.evaluate(()=>window.__datei),geraetestimme:await p.evaluate(()=>window.__tts.slice(0,5)),fehlend:await p.evaluate(()=>(window.MYNA_TTS_MISSING||[]).map(m=>m.text).slice(0,6))}; }
  catch(e){ R[spiel]='FEHLER '+e.message.slice(0,60); }
  await ctx.close(); }
 console.log(JSON.stringify(R,null,1)); await b.close(); })();
