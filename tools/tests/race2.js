module.exports=async H=>{ const {p1,p2}=H; await p1.waitForTimeout(2500);
 // Spieler 1 startet Rennen, Spieler 2 bekommt Einladung
 console.log('start'); await p1.evaluate(()=>{ window.__rcn=[]; const f=Rennen.onNet; Rennen.onNet=m=>{ window.__rcn.push(m.t); f(m); }; }); await p1.evaluate(()=>{ window.__rg.startRace(); }); console.log('started'); await p1.waitForSelector('.rc [data-go]',{timeout:10000}); console.log('wahl'); await p1.evaluate(()=>document.querySelector('.rc [data-go]').click()); console.log('go');
 await p2.waitForSelector('[data-ja]',{timeout:15000}); console.log('Einladung bei Spieler 2: ja');
 await p2.bringToFront(); await p2.evaluate(()=>document.querySelector('[data-ja]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p2.waitForTimeout(1500); console.log('P2 net', await p2.evaluate(()=>window.__rg.net.connected), 'P1 rc-msgs', await p1.evaluate(()=>window.__rcn.slice(0,5).join(','))); await p1.bringToFront();
 await p1.waitForTimeout(8000); console.log('P1', await p1.evaluate(()=>Rennen.dbg()&&[Rennen.dbg().phase,Rennen.dbg().waiting,Rennen.dbg().cT].join('|')), 'P2', await p2.evaluate(()=>Rennen.dbg()&&Rennen.dbg().phase), await p2.evaluate(()=>!!document.querySelector('.rc')), await p1.evaluate(()=>document.querySelector('.rc .msg')&&document.querySelector('.rc .msg').textContent)); await p1.waitForFunction(()=>Rennen.dbg()&&Rennen.dbg().phase==='race',null,{timeout:30000}); await p2.waitForFunction(()=>Rennen.dbg()&&Rennen.dbg().phase==='race',null,{timeout:30000});
 await p1.waitForTimeout(4000);
 const r1=await p1.evaluate(()=>{ const d=Rennen.dbg(); return {me:+d.me.s.toFixed(1),remote:d.remote&&+d.remote.s.toFixed(1),ai:d.ai.length}; });
 const r2=await p2.evaluate(()=>{ const d=Rennen.dbg(); return {me:+d.me.s.toFixed(1),remote:d.remote&&+d.remote.s.toFixed(1),ai:d.ai.length}; });
 console.log('Spieler 1 sieht Spieler 2:', JSON.stringify(r1), '| Spieler 2 sieht Spieler 1:', JSON.stringify(r2));
};
