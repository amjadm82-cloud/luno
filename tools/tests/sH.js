const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream']}); const errs=[];
 const mk=async(name)=>{ const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,isMobile:true});
  await ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.fam.room','"testroom12345678"'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1000); return p; };
 const start=async p=>{ await p.evaluate(()=>document.querySelector('#home-games [data-game="ryan"]').click()); await p.waitForSelector('[data-c="duo"]'); await p.click('[data-c="duo"]'); await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000}); };
 const p1=await mk('A'); await start(p1); await p1.waitForFunction(()=>window.__rg.net.peer&&window.__rg.net.peer.open,null,{timeout:30000});
 console.log('A role', await p1.evaluate(()=>[window.__rg.net.role, window.MYNA_ROOM]));
 const p2=await mk('B'); await start(p2); await p2.waitForFunction(()=>window.__rg.net.connected,null,{timeout:40000}).catch(()=>{});
 console.log('B role', await p2.evaluate(()=>[window.__rg.net.role, window.__rg.net.connected, window.MYNA_ROOM]));
 await p1.bringToFront(); await p1.waitForTimeout(1500); console.log('A connected', await p1.evaluate(()=>window.__rg.net.connected));
 // dritter Fremd-Raum darf nicht verbinden
 const p3ctx=await b.newContext(); await p3ctx.addInitScript(()=>{ window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.fam.room','"otherfamily999"'); localStorage.setItem('luno.premium',JSON.stringify({until:Date.now()+1e9})); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; });
 const p3=await p3ctx.newPage(); await p3.goto('http://127.0.0.1:8805/'); await p3.waitForTimeout(800); await start(p3); await p3.waitForTimeout(4000); console.log('C (andere Familie) role', await p3.evaluate(()=>[window.__rg.net.role,window.__rg.net.connected,window.MYNA_ROOM]));
 console.log(errs); await b.close(); })();
