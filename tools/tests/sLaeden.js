module.exports=async H=>{ const {p1}=H; const p=p1; const R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); window.__rg.earnTaler(900,'Test'); document.querySelectorAll('#rg-banner').forEach(e=>e.style.display='none'); });
 for(const [id,x,z] of [['carshop',24,14.5],['sweets',-12,14.5]]){
  await p.evaluate(([x,z])=>{ const S=window.__rg; S.player.position.set(x,0,z); S.yaw=Math.PI; },[x,z]); await p.waitForTimeout(700); R[id+'Btn']=await p.$eval('#rg-site',e=>!e.hidden&&e.textContent); await tap('#rg-site'); await p.waitForTimeout(2200);
  R[id+'Raum']=await p.evaluate(()=>window.__rg.room&&window.__rg.room.id); await p.screenshot({path:`/tmp/${id}_1.png`});
  // zu einem Auto / Regal gehen
  const sp=await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; const s=Rm.spots.find(s=>/^(car-|food-)/.test(s.id)); S.player.position.set(Rm.x+s.x,0,Rm.z+s.z+.3); S.yaw=0; return s.id; }); await p.waitForTimeout(800); R[id+'Act']=await p.$eval('#w2-act',e=>!e.hidden&&e.textContent);
  await p.screenshot({path:`/tmp/${id}_2.png`}); await tap('#w2-act'); await p.waitForTimeout(400); R[id+'Card']=await p.$eval('.rg-shop.w2',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)).catch(()=>null);
  const t0=await p.evaluate(()=>window.__rg.taler); await tap('[data-buy],[data-eat]'); await p.waitForTimeout(500); R[id+'Kauf']=t0-(await p.evaluate(()=>window.__rg.taler));
  await p.evaluate(()=>document.querySelectorAll('.rg-shop').forEach(e=>e.remove())); await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x,0,Rm.z+Rm.D/2-1); }); await p.waitForTimeout(500); await tap('#w2-act'); await p.waitForTimeout(1300);
  R[id+'Raus']=await p.evaluate(()=>({room:!!window.__rg.room,z:+window.__rg.player.position.z.toFixed(1)})); }
 // VIP-Bereich Foto
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(24,0,14.5); }); await p.waitForTimeout(500); await tap('#rg-site'); await p.waitForTimeout(2200);
 await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x+Rm.W/2-5,0,Rm.z+4); S.yaw=0; S.pitch=.25; }); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/carshop_vip.png'});
 H.log(R); };
