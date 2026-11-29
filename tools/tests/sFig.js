const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const errs=[];
 for(const [vw,vh,tag] of [[1180,820,'tab'],[390,844,'phone']]){
 const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,locale:'de-CH'});
 await ctx.addInitScript(()=>{ localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.rg.taler1','400'); localStorage.setItem('luno.rg.taler','400'); });
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('http://127.0.0.1:8805/index.html'); await p.waitForSelector('#kid3d:not([hidden])',{timeout:30000}); await p.waitForTimeout(500);
 await p.screenshot({path:'/tmp/fg/home_'+tag+'.png'});
 await p.click('#btn-fig'); await p.waitForSelector('.mf-ov'); await p.waitForTimeout(1500); console.log('Geschlecht-Knöpfe:', await p.$$eval('[data-g]',a=>a.length), 'Figuren:', await p.$$eval('[data-fig]',a=>a.map(x=>x.dataset.fig).join(','))); await p.screenshot({path:'/tmp/fg/dlg_'+tag+'.png'});
 if(tag==='tab'){ await p.click('[data-g="m"]'); await p.waitForTimeout(500); console.log('Mädchen-Figuren:', await p.$$eval('[data-fig]',a=>a.map(x=>x.dataset.fig).join(','))); await p.click('[data-fig="m_astro"]'); await p.waitForTimeout(400); await p.click('[data-hair="locken"]'); await p.click('[data-buy="helm"]'); await p.waitForTimeout(800);
  console.log('Taler nach Kauf:', await p.evaluate(()=>Figur.taler()), 'cfg', JSON.stringify(await p.evaluate(()=>Figur.load())));
  await p.screenshot({path:'/tmp/fg/dlg2_'+tag+'.png'}); await p.click('.mf-ok'); await p.waitForTimeout(800); await p.screenshot({path:'/tmp/fg/home2_'+tag+'.png'}); }
 await ctx.close(); }
 console.log('errors',errs); await b.close(); })();
