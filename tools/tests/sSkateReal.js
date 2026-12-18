// Skate-Strasse + Skateshop «super realistisch» (Adam 18.12.2026): Bilder Strasse Tag/Abend + Skateshop,
// Bildrate, Board-Teile (Kicktails, Rollen drehen), Skate-Haltung, Kaufen im Skateshop. Aufruf: node run.js sSkateReal.js x ipad|phone
module.exports=async H=>{ const p=H.p1, R={}, dev=process.env.DEV||'ipad', out='/tmp/nachher/'+dev; require('fs').mkdirSync(out,{recursive:true});
  const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
  await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
  await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); document.querySelectorAll('#rg-banner').forEach(e=>e.style.display='none'); window.__mode='right'; window.__rg.mic='ok'; window.__rg.earnTaler(800,'Test'); });
  R.qualitaet=await p.evaluate(()=>window.SkateReal&&SkateReal.quality());
  // ---- Skateshop innen ----
  await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(-27.8,0,13.8); S.yaw=Math.PI; S.pitch=.35; }); await p.waitForTimeout(1200); await tap('#rg-site'); await p.waitForTimeout(2200);
  R.raum=await p.evaluate(()=>window.__rg.room&&window.__rg.room.id);
  await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x+1,0,Rm.z+4.5); S.yaw=0; S.pitch=.22; }); await p.waitForTimeout(1500); await p.screenshot({path:out+'/shop_wand.png'});
  await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x+4,0,Rm.z-2); S.yaw=Math.PI*.78; S.pitch=.25; }); await p.waitForTimeout(1500); await p.screenshot({path:out+'/shop_kasse.png'});
  // Kaufen: Blitz-Board (Taler gehen weg, Board gehört mir)
  await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; const s=Rm.spots.find(s=>s.id==='board-blitz'); S.player.position.set(Rm.x+s.x,0,Rm.z+s.z); S.yaw=0; }); await p.waitForTimeout(900);
  R.act=await p.$eval('#w2-act',e=>!e.hidden&&e.textContent); await p.evaluate(()=>document.querySelector('#w2-act')._sp.fn()); await p.waitForTimeout(900); await p.screenshot({path:out+'/shop_karte.png'});
  const t0=await p.evaluate(()=>window.__rg.taler); R.kaufKnopf=await p.evaluate(()=>{ const b=document.querySelector('[data-buy]'); if(!b) return false; b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; }); await p.waitForTimeout(600);
  R.bezahlt=t0-(await p.evaluate(()=>window.__rg.taler)); R.besitz=await p.evaluate(()=>Object.keys(localStorage).filter(k=>/skate.boards/.test(k)).map(k=>localStorage.getItem(k)).join());
  await p.evaluate(()=>document.querySelectorAll('.rg-shop').forEach(e=>e.remove()));
  // ---- Skate-Strasse Tag und Abend ----
  for(const abend of [false,true]){
    await p.evaluate(a=>{ window.__skateKeinWechsel=true; window.__skAbend=a; document.querySelectorAll('.rg-shop').forEach(e=>e.remove()); },abend);
    if(!(await p.evaluate(()=>window.__rg.room&&window.__rg.room.id==='skate'))){ await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(-27.8,0,13.8); S.yaw=Math.PI; }); await p.waitForTimeout(1200); await tap('#rg-site'); await p.waitForTimeout(2200); }
    await p.evaluate(()=>{ const Rm=window.__rg.room; Rm.spots.find(s=>s.id==='strasse').fn(); });
    await p.waitForFunction(()=>window.Skate&&window.Skate.active(),null,{timeout:15000}); await p.waitForTimeout(3500);
    await p.screenshot({path:out+'/strasse_'+(abend?'abend':'tag')+'.png'});
    await p.evaluate(()=>document.querySelector('.sk [data-j]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(260); await p.screenshot({path:out+'/ollie_'+(abend?'abend':'tag')+'.png'});
    await p.waitForTimeout(6000);
    R['lauf_'+(abend?'abend':'tag')]=await p.evaluate(()=>{ const D=Skate.dbg(); return { fps:Math.round(D.fps), abend:D.evening, pz:Math.round(D.pz), info:D.info, q:SkateReal.quality() }; });
    await p.evaluate(()=>document.querySelector('.sk [data-x]').click()); await p.waitForTimeout(800); await p.evaluate(()=>{ const b=document.querySelector('.sk [data-fertig]'); b&&b.click(); }); await p.waitForTimeout(2500);
    R['zurueck_'+abend]=await p.evaluate(()=>!window.Skate.active()&&!window.__rg.paused);
  }
  // Board-Teile prüfen
  R.board=await p.evaluate(()=>{ const g=Skate.board(THREE,{farbe:'#ffd23f'},{}); const w=g.userData.wheels; const r0=w[0].rotation.y; g.userData.spin(1); let tail=0; const pos=g.userData.deck.geometry.attributes.position; for(let i=0;i<pos.count;i++) tail=Math.max(tail,pos.getY(i)); return { rollen:w.length, drehen:w[0].rotation.y!==r0, kicktail:+tail.toFixed(3) }; });
  H.log(R);
};
