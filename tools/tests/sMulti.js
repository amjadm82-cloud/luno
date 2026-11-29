// Teil B: 4 Spieler im Familienraum (Block-Welt): jeder sieht die Figuren der anderen, Rennen zu viert mit allen Autos; Raum voll bei mehr als maxSpieler
module.exports=async H=>{ const {p1,p2,mkCtx,errs}=H; const R={};
 const open=async(name,fig)=>{ const ctx=await mkCtx(); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' '+e.message)); await p.addInitScript(f=>{ localStorage.setItem('luno.rg.figur2',JSON.stringify({fig:f})); },fig); await p.goto('http://127.0.0.1:8805/2/'); await p.waitForSelector('#p2-start',{timeout:20000}); await p.$eval('#p2-start',b=>b.click()); return p; };
 const p3=await open('P3','m_ninja'), p4=await open('P4','b_ritter'); const all=[p1,p2,p3,p4];
 for(let i=0;i<60;i++){ await p1.waitForTimeout(2000); const n=await p1.evaluate(()=>[...window.__rg.net.conns.keys()].filter(c=>c.ok).length); if(n>=3) break; }
 await p1.waitForTimeout(3000);
 R.hostConns=await p1.evaluate(()=>[...window.__rg.net.conns.values()]);
 R.me=await Promise.all(all.map(p=>p.evaluate(()=>window.__rg.net.me)));
 R.seen=await Promise.all(all.map(p=>p.evaluate(()=>[...window.__rg.net.others.entries()].filter(([k,g])=>g&&g.visible).map(([k])=>k).sort())));
 R.figs=await Promise.all(all.map(p=>p.evaluate(()=>Object.fromEntries([...window.__rg.net.figs].map(([k,v])=>[k,v.fig])))));
 for(const p of all) await p.evaluate(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()));
 for(const p of all) await p.evaluate(()=>{ window.__flap=0; let last=window.__rg.net.connected; setInterval(()=>{ const c=window.__rg.net.connected; if(c!==last){ window.__flap++; last=c; } },200); });
 for(const p of all) await p.evaluate(()=>{ window.__rx=[]; const o=Rennen.onNet; Rennen.onNet=m=>{ window.__rx.push(m.t+(m._p||'')); o(m); }; });
 // Rennen: Spieler 1 startet, alle anderen fahren mit
 await p1.evaluate(()=>{ window.__rg.startRace(); }); await p1.waitForSelector('.rc-choose, [data-go], .rc-ch',{timeout:20000}).catch(()=>{});
 await p1.$eval('[data-go]',b=>b.click()).catch(e=>console.log('nogo',e.message));
 await Promise.all([p2,p3,p4].map(async p=>{ await p.waitForSelector('[data-ja]',{timeout:40000}).catch(()=>{}); await p.$eval('[data-ja]',b=>b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))).catch(()=>{}); }));
 for(let i=0;i<30;i++){ await p1.waitForTimeout(2000); const n=await p1.evaluate(()=>{ const d=window.Rennen&&Rennen.dbg&&Rennen.dbg(); return d&&d.remotes?d.remotes.length:0; }); if(n>=3) break; }
 R.raceRemotes=await Promise.all(all.map(p=>p.evaluate(()=>window.Rennen&&Rennen.dbg&&Rennen.dbg()&&Rennen.dbg().remotes?Rennen.dbg().remotes.length:null).catch(()=>'x')));
 R.raceCars=await Promise.all(all.map(p=>p.evaluate(()=>{ const d=window.Rennen&&Rennen.dbg&&Rennen.dbg(); return d?d.ai.length+1+(d.remotes||[]).length:null; }).catch(()=>'x')));
 R.rx=await Promise.all(all.map(p=>p.evaluate(()=>[...new Set(window.__rx)]))); R.flap=await Promise.all(all.map(p=>p.evaluate(()=>window.__flap))); R.phase=await Promise.all(all.map(p=>p.evaluate(()=>{ const d=Rennen.dbg(); return d&&d.phase; }))); H.log(R); };
