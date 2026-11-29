const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[]; const de=/[äöüßÄÖÜ]|\b(der|die|das|und|ist|du|ich|nicht|noch|mit|Wort|Wörter|Spieler|Tag|sag|Sag|Tippe|Buchstaben|Runde|Zurück|Spiel)\b/;
 const store=process.argv[2]==='store';
 for(const g of ['home','lese','ballons','laender','robo','rennen','karussell','lauf','flug']){
  const ctx=await b.newContext({viewport:{width:1280,height:800},hasTouch:true,isMobile:true}); await ctx.addInitScript(s=>{ if(s) window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); },store);
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(g+': '+e.message)); await p.goto('http://127.0.0.1:8805/?lang=en'); await p.waitForTimeout(800);
  if(g!=='home'){ await p.click('#btn-games'); await p.waitForTimeout(300); if(g==='home') {} await p.evaluate(g=>document.querySelector(`.game[data-game="${g}"]`).click(),g); await p.waitForTimeout(1200);
    const ch=await p.$('#choices .choice'); if(['ballons','robo','rennen','karussell','lauf','flug'].includes(g) && ch){ await p.evaluate(()=>document.querySelector('#choices .choice').click()); } await p.waitForTimeout(3500); }
  else { await p.click('#btn-games'); await p.waitForTimeout(400); }
  const r=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').flatMap(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim())).filter(Boolean));
  const bad=[...new Set(r.filter(x=>de.test(x)))]; console.log(g, bad.slice(0,15)); await p.screenshot({path:`en_${g}.png`}); await ctx.close(); }
 console.log(errs); await b.close(); })();
