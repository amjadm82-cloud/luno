// Teil 0: Nach JEDEM Fenster ist die Steuerung sofort frei – auch wenn der Finger beim Aufgehen noch auf dem Joystick lag
module.exports=async H=>{ const {p1}=H; const p=p1; const R={fails:[],runs:0};
 const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); window.__rg.earnTaler(3000,'Test'); localStorage.setItem('luno.wunsch.aus','0'); });
 const joyC=async()=>p.evaluate(()=>{ const r=document.querySelector('#rg-joy').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
 const vp=p.viewportSize(); let pid=10;
 // Finger wie auf dem Tablet: jede Berührung hat eine NEUE pointerId (Maus hat immer dieselbe – das würde den Fehler verdecken)
 const touch=(type,x,y,id)=>p.evaluate(([type,x,y,id])=>{ const el=document.elementFromPoint(x,y)||document.body; el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,pointerId:id,pointerType:'touch',isPrimary:true,clientX:x,clientY:y})); },[type,x,y,id]);
 // Steuerung prüfen: echter Finger auf den Joystick → Figur läuft; Sprung-Knopf → Figur steigt
 const ctrlOk=async tag=>{ R.runs++; await p.waitForTimeout(250); const c=await joyC(); const pos0=await p.evaluate(()=>{ const pp=window.__rg.player.position; return {x:pp.x,z:pp.z}; });
   let moved=0; for(const [dx,dy] of [[0,-40],[0,40],[-40,0],[40,0]]){ const a=await p.evaluate(()=>{ const pp=window.__rg.player.position; return {x:pp.x,z:pp.z}; });
     const id=++pid; await touch('pointerdown',c.x,c.y,id); await touch('pointermove',c.x+dx/2,c.y+dy/2,id); await touch('pointermove',c.x+dx,c.y+dy,id); await p.waitForTimeout(450); await touch('pointerup',c.x+dx,c.y+dy,id);
     const b=await p.evaluate(()=>{ const pp=window.__rg.player.position; return {x:pp.x,z:pp.z}; }); moved=Math.hypot(b.x-a.x,b.z-a.z); if(moved>.3) break; }
   const st=await p.evaluate(()=>{ const S=window.__rg; return {paused:!!S.paused,joy:S.joy,onGround:S.onGround}; });
   if(moved<.3) { R.fails.push({tag,why:'läuft nicht',st}); return; }
   const j=await p.evaluate(async()=>{ const S=window.__rg, pp=S.player.position, w=ms=>new Promise(r=>setTimeout(r,ms)); for(let i=0;i<40&&!S.onGround;i++) await w(100); const y0=pp.y; const b=document.querySelector('#rg-jump'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); let top=y0; for(let i=0;i<8;i++){ await w(60); top=Math.max(top,pp.y); } return top-y0; });
   if(j<.4) R.fails.push({tag,why:'springt nicht',j,st}); };
 // Finger liegt auf dem Joystick, dann geht ein Fenster auf, Finger wird ÜBER dem Fenster losgelassen
 const holdThen=async(open)=>{ const c=await joyC(), id=++pid; await touch('pointerdown',c.x,c.y,id); await touch('pointermove',c.x,c.y-30,id); await open(); await p.waitForTimeout(500); await touch('pointerup',vp.width/2,vp.height/2,id); };
 const closeBy=async sel=>{ await p.waitForSelector(sel,{timeout:15000}); await p.click(sel); await p.waitForTimeout(300); };
 for(let r=0;r<3;r++){
  // 1 Wunsch-Dialog → «Später»
  await holdThen(()=>p.evaluate(()=>{ window.Wunsch.earn('klein'); })); await closeBy('.ws-ov [data-later]'); await ctrlOk('wunsch#'+r);
  // 2 Wunsch-Stern oben antippen (Meine Wünsche) → schliessen
  await holdThen(()=>p.evaluate(()=>document.querySelector('#rg-wish').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})))); await p.waitForTimeout(400);
  const wo=await p.$('.ws-ov'); R['wishPanel'+r]=!!wo; if(wo){ const x=await p.$('.ws-ov [data-x]'); if(x) await x.click(); else await p.evaluate(()=>document.querySelectorAll('.ws-ov').forEach(e=>e.remove())); } await ctrlOk('wunschstern#'+r);
  // 3 Laden
  await holdThen(()=>p.evaluate(()=>window.__rg.shopUI('sweets'))); await p.evaluate(()=>{ const b=document.querySelector('.rg-shop .x,.rg-shop [data-x],.rg-shop .close'); if(b) b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})), b.click&&b.click(); else document.querySelectorAll('.rg-shop').forEach(e=>e.remove()); }); await p.waitForTimeout(300); await p.evaluate(()=>document.querySelectorAll('.rg-shop').forEach(e=>e.remove())); await ctrlOk('laden#'+r);
  // 4 Prüf-Aufgabe (ohne Mikrofon)
  await holdThen(()=>p.evaluate(()=>{ window.__pf=window.Pruef.ask({root:document.body,t:{text:'Hund',id:'x',letter:false,emoji:'🐶'},say:()=>{}}); })); await p.waitForTimeout(300); await p.evaluate(()=>document.querySelectorAll('.pf-ov').forEach(e=>e.remove())); await ctrlOk('pruef#'+r);
  // 5 Mikrofon-Frage
  await holdThen(()=>p.evaluate(()=>{ const d=document.createElement('div'); d.className='rg-micask'; d.innerHTML='<div class="box"><button class="no">x</button></div>'; document.querySelector('.rg-wrap,#rg-root,body').append(d); })); await p.evaluate(()=>document.querySelectorAll('.rg-micask').forEach(e=>e.remove())); await ctrlOk('mikrofon#'+r);
 }
 R.resets=await p.evaluate(()=>window.__rg.popupResets||0);
 H.log(R); };
