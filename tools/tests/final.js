module.exports=async H=>{ const {p1,p2}=H; const R={}; const tap=(pg,sel)=>pg.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },sel);
 // Runde: 3 Minuten wählen, Spieler 2 bestätigt
 await p1.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await tap(p1,'.rg-pick button[data-m="3"]');
 if(p2){ await p2.waitForSelector('.rg-pick .ok',{timeout:20000}); await tap(p2,'.rg-pick .ok'); }
 await p1.waitForFunction(()=>window.__rg.phase==='day'&&window.__rg.word,null,{timeout:20000});
 R.round=await p1.evaluate(()=>document.querySelector('.rg-tbig').textContent);
 // Mikrofon + Bonuszeit
 R.micDot=await p1.evaluate(()=>document.querySelector('#rg-mst').className);
 R.talkP1=await H.talk(p1,'kid'); R.bonusP1=await p1.evaluate(()=>window.__rg.bonus);
 if(p2){ await p2.bringToFront(); R.talkP2=await H.talk(p2,'right'); await p1.bringToFront(); await p1.waitForTimeout(600); R.bonusAfterP2=await p1.evaluate(()=>[window.__rg.bonus, document.querySelector('.rg-tbig').textContent]); }
 await p1.evaluate(()=>{ window.__srErr='not-allowed'; }); await tap(p1,'#rg-mic'); await p1.waitForSelector('.rg-mhelp',{timeout:30000}); R.micDenied=await p1.evaluate(()=>[!!document.querySelector('.rg-mhelp'), document.querySelector('#rg-mst').className]);
 await p1.evaluate(()=>{ window.__srErr=null; }); await tap(p1,'.rg-mhelp .c');
 // Auto auf der Strasse
 R.car=await p1.evaluate(async()=>{ const S=window.__rg; S.enterCar(S.cars.find(c=>c.id==='w-buggy')); const c=S.drive; c.x=8; c.z=-30; c.h=0; S.gas=true; await new Promise(r=>setTimeout(r,2500)); S.gas=false; return {type:c.type, onRoad:S.onRoad(c.x,c.z), spd:+c.spd.toFixed(1), z:Math.round(c.z)}; });
 if(p2){ await p2.waitForTimeout(700); R.p2SeesCar=await p2.evaluate(()=>{ const c=window.__rg.cars.find(q=>q.id==='w-buggy'); return [c.driver, Math.round(c.z)]; });
   await p2.bringToFront(); R.p2drive=await p2.evaluate(async()=>{ const S=window.__rg; S.player.position.set(-5,0,5.8); await new Promise(r=>setTimeout(r,500)); const btn=document.querySelector('#rg-drive').textContent; document.querySelector('#rg-drive').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); const c=S.drive; if(!c) return {btn,ok:false}; c.h=Math.PI/2; S.gas=true; await new Promise(r=>setTimeout(r,1200)); S.gas=false; return {btn, type:c.type, x:Math.round(c.x)}; });
   await p1.bringToFront(); await p1.waitForTimeout(700); R.p1SeesP2Car=await p1.evaluate(()=>{ const c=window.__rg.cars.find(q=>q.id==='w-roller'); return [c.driver, Math.round(c.x)]; }); await p2.evaluate(()=>window.__rg.exitCar(true)); }
 await p1.evaluate(()=>window.__rg.exitCar(true));
 // Laden: Taler verdienen, Lolli kaufen
 R.shop=await p1.evaluate(async()=>{ const S=window.__rg; S.earnTaler(20,'Test'); const t0=S.taler; S.player.position.set(-12,0,13.6); await new Promise(r=>setTimeout(r,500)); const btn=document.querySelector('#rg-site').textContent; document.querySelector('#rg-site').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); await new Promise(r=>setTimeout(r,1800)); const inRoom=S.room&&S.room.id; S.shopUI('sweets'); await new Promise(r=>setTimeout(r,200)); S.food=50; document.querySelector('.rg-shop button[data-i="2"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); await new Promise(r=>setTimeout(r,300)); document.querySelector('.rg-shop .rg-xbtn').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); window.Welt2.leave(); await new Promise(r=>setTimeout(r,900)); return {btn, inRoom, taler:[t0,S.taler], food:Math.round(S.food), raus:!S.room}; });
 // Leere Balken
 R.sleep=await p1.evaluate(async()=>{ const S=window.__rg; const h0=S.hearts; S.player.position.set(-25,0,-25); S.drink=0.01; await new Promise(r=>setTimeout(r,5200)); const p=S.player.position; return {stars:[h0,S.hearts], home:[Math.round(p.x),Math.round(p.z)], bars:[Math.round(S.food),Math.round(S.drink)]}; });
 if(p2) R.p2NotAsleep=await p2.evaluate(()=>[window.__rg.hearts, !(window.__rg.sleepT>0)]);
 // Sätze (Level 2)
 const sp=p2||p1; if(p2) await p2.bringToFront(); await sp.evaluate(()=>{ const S=window.__rg; S.spoken=19; S.forceTalk={text:'HUND',letter:false,emoji:'🐶'}; }); await H.talk(sp,'right'); await sp.waitForTimeout(2200);
 const tl0=await sp.evaluate(()=>window.__rg.taler); await sp.evaluate(()=>{ window.__rg.forceTalk={text:'Wir bauen ein Haus.',letter:false,sentence:true,emoji:'🧱'}; }); await H.talk(sp,'right');
 R.sentence=await sp.evaluate(t=>[window.__rg.level, window.__rg.taler-t],tl0); await p1.bringToFront(); await p1.waitForTimeout(500);
 // Anti-Stuck
 R.stuck=await p1.evaluate(async()=>{ const S=window.__rg, cells=[...S.dbg.treeSolid].map(k=>k.split(',').map(Number)); let bad=0, fr=0, f0=S.dbg.renderer.info.render.frame; for(let i=0;i<60;i++){ const c=cells[Math.floor(Math.random()*cells.length)]; S.player.position.set(c[0]+(Math.random()-.5)*.9,c[1]+Math.random()*.9,c[2]+(Math.random()-.5)*.9); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); const p=S.player.position; if(!S.dbg.freeAt(p.x,p.y,p.z)){ bad++; if(!window.__bd) window.__bd=[]; window.__bd.push([+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),S.dbg.carBlock(p.x,p.y,p.z),S.drive?1:0,S.climb?1:0,S.phase,S.sleepT||0,!!S.ko, S.dbg.unstuck()]); } } return {sample:(window.__bd||[]).slice(0,3),bad, framesRendered:S.dbg.renderer.info.render.frame-f0, visible:document.visibilityState}; });
 // Nacht 4 mit Bossen + Stein-Freund, dann Morgen -> Einkaufspause -> nächste Runde
 R.night=await p1.evaluate(async()=>{ const S=window.__rg; S.day=2; S.setPhase('build'); S.setPhase('night'); await new Promise(r=>setTimeout(r,800)); return {mobs:S.monsters.map(m=>m.type).join(','), golem:!!S.golem}; });
 if(p2){ await p2.waitForTimeout(800); R.p2night=await p2.evaluate(()=>[window.__rg.phase, window.__rg.monsters.length]); }
 R.cycle=await p1.evaluate(async()=>{ const S=window.__rg; S.setPhase('morning'); await new Promise(r=>setTimeout(r,400)); const a=[S.phase, !document.querySelector('#rg-next').hidden]; document.querySelector('#rg-next').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); await new Promise(r=>setTimeout(r,300)); return a.concat([S.phase]); });
 if(p2){ await p2.waitForSelector('.rg-pick',{timeout:15000}).catch(()=>{}); R.p2shopPick=await p2.evaluate(()=>[window.__rg.phase, !!document.querySelector('.rg-pick')]); }
 await p1.screenshot({path:'final_'+(p2?'mp':'sp')+'.png'});
 H.log(R); };
