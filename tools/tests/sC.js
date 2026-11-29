module.exports=async H=>{ const {p1,p2}=H;
 const pickRound=async pg=>{ await pg.waitForSelector('.rg-pick button[data-m="5"]',{timeout:40000}); await pg.evaluate(()=>document.querySelector('.rg-pick button[data-m="5"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); };
 await pickRound(p1); if(p2){ await p2.waitForSelector('.rg-pick .ok',{timeout:20000}); await p2.evaluate(()=>document.querySelector('.rg-pick .ok').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); } await p1.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p1.evaluate(()=>{ const S=window.__rg; document.querySelector('#rg-banner').style.display='none'; S.player.position.set(24,0,7.5); S.yaw=Math.PI; });
 await p1.waitForTimeout(2500); await p1.screenshot({path:'c_dealer.png'});
 await p1.evaluate(()=>{ const S=window.__rg; S.player.position.set(14,0,10); S.yaw=Math.PI*0.8; }); await p1.waitForTimeout(1500); await p1.screenshot({path:'c_dealer2.png'});
 // Laden öffnen
 await p1.evaluate(()=>{ const S=window.__rg; S.taler=1200; S.player.position.set(24,0,15.6); }); await p1.waitForTimeout(800);
 H.log('site', await p1.evaluate(()=>{ const b=document.querySelector('#rg-site'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return [b.dataset.id,b.hidden,!!document.querySelector('.rg-shop'),window.__rg.phase,window.__rg.ko]; })); await p1.waitForTimeout(800); H.log('still', await p1.evaluate(()=>!!document.querySelector('.rg-shop'))); await p1.screenshot({path:'c_carshop.png'});
 H.log('shop items', await p1.evaluate(()=>document.querySelectorAll('.rg-shop button[data-k]').length));
 await p1.evaluate(()=>document.querySelector('.rg-shop button[data-k="monster"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p1.waitForTimeout(500);
 H.log('owned', await p1.evaluate(()=>window.__rg.owned), 'taler', await p1.evaluate(()=>window.__rg.taler));
 await p1.evaluate(()=>document.querySelector('.rg-xbtn').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 await p1.evaluate(()=>{ const S=window.__rg; S.player.position.set(-12,0,15.4); S.hearts=8; }); await p1.waitForFunction(()=>document.querySelector('#rg-site').dataset.id==='sweets',null,{timeout:8000});
 await p1.evaluate(()=>document.querySelector('#rg-site').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p1.waitForTimeout(800); await p1.screenshot({path:'c_market.png'});
 await p1.evaluate(()=>document.querySelector('.rg-shop .it.good button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p1.waitForTimeout(300);
 H.log('hearts after broccoli', await p1.evaluate(()=>window.__rg.hearts));
 await p1.evaluate(()=>document.querySelector('.rg-xbtn').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 // alle Autos nebeneinander anschauen
 await p1.evaluate(()=>{ const S=window.__rg; const ks=["kombi","pickup","icecream","police","fire","suv","monster","hyper","ufo"]; S.dbg.showcase=[]; ks.forEach((k,i)=>{ const c=S.addCarDbg(k,"t-"+k,-30+i*6.5,-20,Math.PI/2); }); S.player.position.set(-4,0,-8); S.yaw=Math.PI*1.12; });
 await p1.waitForTimeout(1500); await p1.screenshot({path:'c_cars.png'});
 if(!p2) return;
 // Miete: P1 fährt Monster-Truck und steigt aus, P2 mietet
 await p2.bringToFront(); await p1.bringToFront();
 await p1.evaluate(()=>{ const S=window.__rg; const c=S.cars.find(c=>c.id==="own1-monster"); S.player.position.set(c.x-3,0,c.z); S.enterCar(c); }); await p1.waitForTimeout(1500);
 await p1.evaluate(()=>document.querySelector('#rg-drive').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p1.waitForTimeout(1500);
 const t1=await p1.evaluate(()=>window.__rg.taler);
 await p2.bringToFront(); await p2.evaluate(()=>{ const S=window.__rg; S.taler=50; const c=S.cars.find(c=>c.id==="own1-monster"); S.player.position.set(c.x+3.2,0,c.z+1.5); }); await p2.waitForTimeout(1200);
 H.log('p2 btn', await p2.evaluate(()=>document.querySelector('#rg-drive').textContent));
 await p2.evaluate(()=>document.querySelector('#rg-drive').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p2.waitForTimeout(1200);
 H.log('p2 driving', await p2.evaluate(()=>window.__rg.drive&&window.__rg.drive.id), 'p2 taler', await p2.evaluate(()=>window.__rg.taler), 'btn', await p2.evaluate(()=>document.querySelector('#rg-drive').textContent));
 await p2.screenshot({path:'c_rent.png'});
 await p1.bringToFront(); await p1.waitForTimeout(800); H.log('p1 taler gain', await p1.evaluate(()=>window.__rg.taler)-t1); await p1.screenshot({path:'c_rent_owner.png'});
 await p2.bringToFront(); H.log('set', await p2.evaluate(()=>{ const S=window.__rg; const a=S.rent.until-Date.now(); S.rent.until=Date.now()+500; return [a, S.rent.until-Date.now()]; })); await p2.waitForTimeout(4000);
 H.log('after expiry p2 drive', await p2.evaluate(()=>[window.__rg.drive&&window.__rg.drive.id, window.__rg.rent, document.querySelector('#rg-drive').textContent]));
 await p1.bringToFront(); await p1.waitForTimeout(1500); H.log('p1 car near owner', await p1.evaluate(()=>{ const S=window.__rg, c=S.cars.find(c=>c.id==="own1-monster"); return +Math.hypot(c.x-S.player.position.x,c.z-S.player.position.z).toFixed(1); }), 'driver', await p1.evaluate(()=>window.__rg.cars.find(c=>c.id==="own1-monster").driver));
};
