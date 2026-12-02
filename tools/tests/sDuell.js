module.exports=async H=>{ const {p1}=H; const p=p1; const R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); document.querySelectorAll('#rg-banner').forEach(e=>e.style.display='none'); window.__mode='right'; window.__rg.mic='ok'; });
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(12,0,-22.5); S.yaw=Math.PI; }); await p.waitForTimeout(1000); await p.screenshot({path:'/tmp/du_schild.png'}); R.btn=await p.$eval('#rg-site',e=>!e.hidden&&e.textContent);
 const t0=await p.evaluate(()=>window.__rg.taler); await tap('#rg-site'); await p.waitForTimeout(600); R.wahl=await p.$eval('.du-ov',e=>e.innerText.replace(/\s+/g,' ').slice(0,200));
 // Sprechen gegen Myna: Fake-Erkennung sagt das richtige Wort (über __srHint)
 await tap('.du-ov [data-g="myna"]'); await p.waitForTimeout(4500); await p.screenshot({path:'/tmp/du_1.png'});
 for(let i=0;i<120;i++){ await p.waitForTimeout(1000); if(await p.$('.mw-end')) break; }
 R.ende=await p.$eval('.mw-end',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null); R.plus=(await p.evaluate(()=>window.__rg.taler))-t0; await p.screenshot({path:'/tmp/du_end.png'});
 await tap('.mw-ok'); await p.waitForTimeout(1500);
 // Zu zweit: Tipp-Duell
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(12,0,-22.5); }); await p.waitForTimeout(600); await tap('#rg-site'); await p.waitForTimeout(500); await tap('.du-ov [data-p="1"]'); await tap('.du-ov [data-g="zwei"]'); await p.waitForTimeout(4500);
 R.zweiKnoepfe=await p.$$eval('.du-side',x=>x.map(s=>s.querySelectorAll('button').length)); await p.screenshot({path:'/tmp/du_2.png'});
 for(let i=0;i<60;i++){ const done=await p.evaluate(()=>{ if(document.querySelector('.mw-end')) return true; const D=window.Welt2; const scr=document.querySelector('.du-side.s0'); if(!scr) return false; return false; }); if(done) break;
   await p.evaluate(()=>{ /* Spieler 1 tippt das richtige Wort: es steht nach dem Treffer auf dem Bildschirm, hier: Probieren aller Knöpfe von Spieler 1 nacheinander */ const bs=[...document.querySelectorAll('.du-side.s0 button:not(.no)')]; if(bs[0]) bs[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }); await p.waitForTimeout(700); }
 R.zweiEnde=await p.$eval('.mw-end',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 R.pokale=await p.evaluate(()=>window.Pokale.list().map(x=>x.s+':'+x.p)); H.log(R); };
