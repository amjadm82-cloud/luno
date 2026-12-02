// Testrahmen: node run.js <testdatei> [mp] [device]
const { chromium, devices } = require('playwright'); const fs=require('fs');
(async()=>{ const file=process.argv[2], mp=process.argv[3]==='mp', dev=process.argv[4]||'tab';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
const prof={tab:{viewport:{width:1280,height:800},userAgent:'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',hasTouch:true,isMobile:true,deviceScaleFactor:1.5},
  ipad:{viewport:{width:1180,height:820},userAgent:'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true,deviceScaleFactor:2},
  phone:{viewport:{width:844,height:390},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true,deviceScaleFactor:3},
  desk:{viewport:{width:1280,height:800}}}[dev];
const mkCtx=async(perm=true)=>{ const ctx=await b.newContext(Object.assign({permissions:perm?['microphone']:[]},prof));
 if(process.env.MAXP) await ctx.route('**/config/spiel.json',async r=>{ const j=JSON.parse(require('fs').readFileSync('/home/claude/luno/config/spiel.json','utf8')); j.mehrspieler={maxSpieler:+process.env.MAXP}; r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(j)}); });
 if(process.env.MUND) await ctx.route('**/config/spiel.json',async r=>{ const j=JSON.parse(require('fs').readFileSync('/home/claude/luno/config/spiel.json','utf8')); j.mundbild.aktiv=true; j.mundbild.basisUrl='http://127.0.0.1:8808/'; r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(j)}); });
 const wav=fs.readFileSync(__dirname+'/tone.wav').toString('base64');
 await ctx.route('https://texttospeech.googleapis.com/**', r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({audioContent:wav})}));
 await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/**', r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/three/node_modules/three/build/three.min.js','utf8')}));
 await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/peerjs/**', r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/peer/node_modules/peerjs/dist/peerjs.min.js','utf8')}));
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.cfg',JSON.stringify({akey:"a",ckey:"c",tts:"chirp",auto:false,name:"Ryan",age:7})); localStorage.setItem('luno.rg.figur2',JSON.stringify({fig:'astronaut'})); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false};
  window.__mode="right"; window.__srN=0; window.__srErr=null;
  class FakeSR{ start(){ window.__srN++; setTimeout(()=>{ if(window.__srErr){ this.onerror&&this.onerror({error:window.__srErr}); this.onend&&this.onend(); return; } const S=window.__rg, t=S&&S.talk; let w=(window.__srHint&&window.__mode==="right")?window.__srHint:"blabla";
      if(t){ if(window.__mode==="right") w=t.letter?({A:"a",B:"beh",C:"zeh",D:"de",E:"e",F:"eff",G:"geh",H:"ha",I:"i",J:"jot",K:"ka",L:"el",M:"em",N:"en",O:"o",P:"pe",Q:"ku",R:"er",S:"es",T:"te",U:"u",V:"vau",W:"we",X:"ix",Y:"ypsilon",Z:"zett"})[t.text.toUpperCase()]:"das ist "+t.text.toLowerCase();
        else if(window.__mode==="kid") w=t.letter?t.text.toLowerCase()+".":t.text.toLowerCase().slice(0,-1); }
      const r=[[{transcript:w}]]; r[0].isFinal=true; this.onstart&&this.onstart(); this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },400); }
    stop(){} abort(){} }
  if(!window.__noSR){ window.SpeechRecognition=FakeSR; window.webkitSpeechRecognition=FakeSR; } });
 return ctx; };
const errs=[]; const ctx=await mkCtx();
const open=async(url,name)=>{ const p=await ctx.newPage(); p.on('pageerror',e=>{ errs.push(name+' '+e.message); console.log('PAGEERR',name,e.message,(e.stack||'').split('\n')[1]); }); await p.goto(url+(process.env.Q||'')); return p; };
const p1=await open('http://127.0.0.1:8805/','P1'); await p1.click('#btn-games'); await p1.click('.game[data-game="ryan"]');
await p1.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:40000});
let p2=null; if(mp){ await p1.waitForFunction(()=>window.__rg.net.peer&&window.__rg.net.peer.open,null,{timeout:30000}); p2=await open('http://127.0.0.1:8805/2/','P2'); await p2.waitForSelector('#p2-start',{timeout:20000}); await p2.click('#p2-start'); await p2.waitForFunction(()=>window.__rg&&window.__rg.net.connected,null,{timeout:40000}); await p1.bringToFront(); }
const H={b,ctx,mkCtx,p1,p2,errs,log:(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))),
  talk:async(pg,mode)=>{ await pg.evaluate(m=>{ window.__mode=m; },mode); await pg.evaluate(()=>document.querySelector('#rg-mic').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
    for(let i=0;i<40;i++){ await pg.waitForTimeout(250); const ask=await pg.$('.rg-micask .yes'); if(ask){ await ask.dispatchEvent('pointerdown'); } if(await pg.evaluate(()=>!!window.__rg.talk)) break; }
    await pg.waitForFunction(()=>!window.__rg.talk,null,{timeout:30000}); return pg.evaluate(()=>({boost:window.__rg.boost})); }};
try{ await require(require('path').resolve(file))(H); }catch(e){ console.log('TESTERR',e.message.slice(0,900)); }
console.log('errors',JSON.stringify(errs.slice(0,6))); await b.close(); })();
