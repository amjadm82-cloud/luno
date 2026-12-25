// Teil 0: Figur darf nach Boost/Wunsch/blauem Objekt nie stecken bleiben – jeder Effekt 10× und kombiniert, danach springen, laufen, fahren
module.exports=async H=>{ const {p1}=H; const p=p1; const R={fails:[],runs:0};
 const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),400); window.__rg.earnTaler(5000,'Test'); localStorage.setItem('luno.wunsch.aus','0');
   /* 1.0.4: der gesuchte Buchstabe erscheint jetzt direkt vor dem Kind – damit beim Test-Laufen kein Wort «aus Versehen» fertig wird (Wunsch-Fenster), sind die Buchstaben hier nicht einsammelbar */ setInterval(()=>{ try{ for(const l of window.__rg.letters) l.sent=1; }catch(e){} },150); });
 // Ein Sprung muss gehen: am Boden → Knopf → steigt → landet wieder
 const jumpOk=async(tag)=>{ R.runs++; const ok=await p.evaluate(async()=>{ const S=window.__rg, pp=S.player.position; const st=()=>({y:+pp.y.toFixed(2),g:S.onGround,vy:+S.vy.toFixed(1),climb:!!S.climb,ko:!!S.ko,sleep:S.sleepT>0,paused:!!S.paused,drive:!!S.drive,phase:S.phase,last:Math.round(performance.now()-S.last)});
     const w=ms=>new Promise(r=>setTimeout(r,ms)); for(let i=0;i<60&&!S.onGround;i++) await w(100); if(!S.onGround) return {stuck:'nicht am Boden',s:st()};
     const y0=pp.y; document.querySelector('#rg-jump').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); document.querySelector('#rg-jump').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
     let top=y0; for(let i=0;i<8;i++){ await w(60); top=Math.max(top,pp.y); } if(top<y0+.4) return {stuck:'springt nicht',s:st()};
     for(let i=0;i<80&&!S.onGround;i++) await w(100); if(!S.onGround) return {stuck:'landet nicht',s:st()};
     /* laufen: in eine freie Richtung (vor, zurück, links, rechts) */ let moved=0; for(const [jx,jy] of [[0,-1],[0,1],[-1,0],[1,0]]){ const x0=pp.x, z0=pp.z; S.joy={x:jx,y:jy}; await w(350); S.joy={x:0,y:0}; moved=Math.hypot(pp.x-x0,pp.z-z0); if(moved>=.3) break; } if(moved<.3&&!S.drive) return {stuck:'läuft nicht',s:st(),moved};
     return null; }); if(ok) R.fails.push({tag,...ok}); };
 const ev=(f,a)=>p.evaluate(f,a);
 const wish=async(type,id)=>{ await ev(([t,i])=>window.__rg.wishGrant({type:t,id:i}),[type,id]); };
 const K=["feuerwerk","trick","jubel","haustier","regenbogen","schnee","farbe","muetze","brille","taler10","sprung"];
 for(let r=0;r<10;r++){
   await ev(()=>{ const S=window.__rg; S.boost=3; S.boostT=12; }); await jumpOk('boost3#'+r);
   await wish('klein',K[r%K.length]); await jumpOk('wunsch-'+K[r%K.length]+'#'+r);
   await wish('klein','sprung'); await ev(()=>{ const S=window.__rg; S.boost=3; S.boostT=12; }); await jumpOk('sprung+boost#'+r);
   await ev(()=>{ const S=window.__rg; const it=S.SWEETS.find(x=>x.jump)||S.SWEETS[0]; S.eat(it); }); await jumpOk('essen-sprung#'+r);
 }
 for(const g of ['haus','haustierimmer']){ await wish('gross',g); await jumpOk('gross-'+g); }
 for(const s of ['helm','umhang','schuhe']){ await wish('laden',s); await jumpOk('laden-'+s); }
 // Wunsch-Dialog (Pause an/aus) 5×, auch «Später»
 for(let r=0;r<5;r++){ await ev(()=>{ window.__rg.noMic=true; Wunsch.earn('klein'); }); await p.waitForSelector('.ws-card',{timeout:6000}); if(r%2) await p.click('.ws-ov [data-later]'); else await p.click('.ws-card[data-i="0"]'); await p.waitForTimeout(400); await jumpOk('wunschdialog#'+r); }
 // Auto und UFO: mit Boost einsteigen, aussteigen, springen
 for(const k of ['buggy','ufo']){ for(let r=0;r<3;r++){ await ev(k=>{ const S=window.__rg, pp=S.player.position; S.boost=3; S.boostT=12; S.jumpT=60; const c=S.addCarDbg(k,'own'+'test'+k+Math.random().toString(36).slice(2,5),pp.x+1.5,pp.z,0); S.enterCar(c); },k); await p.waitForTimeout(500); await ev(()=>{ const S=window.__rg; if(S.drive) document.querySelector('#rg-drive').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }); await p.waitForTimeout(400); await ev(()=>{ if(window.__rg.drive) window.__rg.exitCarDbg&&window.__rg.exitCarDbg(); }); await jumpOk('auto-'+k+'#'+r); } }
 // App kurz im Hintergrund während eines Sprungs
 for(let r=0;r<3;r++){ await ev(()=>{ const S=window.__rg; S.boost=3; S.boostT=12; document.querySelector('#rg-jump').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(1500); await ev(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); }); await jumpOk('hintergrund#'+r); }
 R.unstuckBtn=await p.$('#rg-unstuck').then(x=>!!x);
 R.jumpT=await ev(()=>window.__rg.jumpT); H.log(R); };
