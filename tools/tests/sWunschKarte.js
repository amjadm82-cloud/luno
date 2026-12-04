// Ryan 04.12.: «1000 Taler» gewünscht, nur 500 bekommen → Taler-Karte beim grossen Wunsch = 1000, beim kleinen = 250
module.exports=async H=>{ const p=H.p1, R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),400); localStorage.setItem('luno.wunsch.aus','0'); });
 for(const art of ['gross','klein']){ await p.evaluate(a=>{ document.querySelectorAll('.ws-ov').forEach(e=>e.remove()); window.Wunsch.earn(a); },art); await p.waitForSelector('.ws-ov',{timeout:8000});
   await p.evaluate(()=>{ const k=document.querySelector('.ws-ov [data-cards]'); if(k) k.click(); }); await p.waitForTimeout(600);
   R[art]=await p.$$eval('.ws-ov .ws-card',x=>x.map(e=>e.innerText.replace(/\s+/g,' ')).filter(t=>/Taler|coins/.test(t)));
   const i=await p.$$eval('.ws-ov .ws-card',x=>x.findIndex(e=>/Taler|coins/.test(e.innerText))); const t0=await p.evaluate(()=>window.__rg.taler); if(i>=0){ await p.click(`.ws-ov .ws-card[data-i="${i}"]`); await p.waitForTimeout(400); const ja=await p.$('.ws-ov .ja'); if(ja){ await ja.click(); await p.waitForTimeout(400); } } R[art+'Plus']=(await p.evaluate(()=>window.__rg.taler))-t0; }
 H.log(R); };
