// Raum voll: maxSpieler=3 → der 4. Spieler wird freundlich abgewiesen und spielt alleine
module.exports=async H=>{ const {p1,mkCtx,errs}=H; const R={};
 const open=async(name)=>{ const ctx=await mkCtx(); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.goto('http://127.0.0.1:8805/2/'); await p.waitForSelector('#p2-start',{timeout:20000}); await p.$eval('#p2-start',b=>b.click()); return p; };
 const p3=await open('P3'); for(let i=0;i<30;i++){ await p1.waitForTimeout(2000); if((await p1.evaluate(()=>window.__rg.net.conns.size))>=2) break; } const p4=await open('P4'); for(let i=0;i<30;i++){ await p4.waitForTimeout(2000); if((await p4.evaluate(()=>window.__rg.net.role))==='solo') break; }
 R.host=await p1.evaluate(()=>[...window.__rg.net.conns.values()]); R.p4role=await p4.evaluate(()=>window.__rg.net.role); R.p4banner=await p4.evaluate(()=>[...document.querySelectorAll('.rg-banner')].map(b=>b.textContent).join(' | ').slice(0,120));
 H.log(R); };
