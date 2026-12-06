// Bauauftrag Ryan 04.12.2026 (Teil 2): Bank-Knöpfe sofort, Zahlenfeld, 800→1000, Raus 20×, Springen/Super-Sprung 10×, grosse Welt, Version
// node run.js sRyan5.js [no] [tab|ipad|phone]   ·   Englisch: Q='?lang=en'
module.exports=async H=>{ const p=H.p1, R={}, EN=(process.env.Q||'').includes('en'), dev=process.argv[4]||'tab';
 const pd=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s), w=ms=>p.waitForTimeout(ms);
 const txt=s=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null), taler=()=>p.evaluate(()=>window.__rg.taler);
 const tap=async s=>{ const b=await p.$(s); if(!b) return false; const bb=await b.boundingBox(); if(!bb) return false; await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2); return true; }; // echter Finger-Tipp
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await pd('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); window.Welt2._bank.reset(); window.__rg.earnTaler(1500,'Test'); });
 const enterBank=async()=>{ await p.evaluate(()=>window.Welt2.enter('bank')); await p.waitForFunction(()=>window.__rg.room&&window.__rg.room.id==='bank',null,{timeout:8000}); };
 const out=async()=>{ await p.evaluate(()=>window.Welt2._.closeUI()); await p.waitForTimeout(150); R.rausSichtbarNachZu=await p.evaluate(()=>!document.querySelector('#w2-exit').hidden); await tap('#w2-exit'); return p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000}).then(()=>true).catch(()=>false); };
 // TEIL 1: Knöpfe sofort nach dem Betreten, ohne Laufen
 await enterBank(); await w(900); R.knoepfeSofort=await txt('.bk-start .bk-main'); await p.screenshot({path:`/tmp/r5_bank_start_${dev}${EN?'_en':''}.png`});
 // Fenster zu → Pfeil hoch (Joystick vor) + 10× Springen in der Bank → nichts hängt, Decke hält
 await pd('.rg-xbtn'); await w(300); await p.evaluate(()=>{ window.__rg.joy={x:0,y:-1}; }); await w(3500); R.autoSchalter=await p.evaluate(()=>!!document.querySelector('.bk-start'));
 await p.evaluate(()=>{ window.__rg.joy={x:0,y:0}; document.querySelectorAll('.rg-shop.w2').forEach(e=>e.remove()); });
 let maxY=0; for(let i=0;i<10;i++){ await p.evaluate(()=>window.__rg.jumpNow()); for(let k=0;k<6;k++){ await w(100); maxY=Math.max(maxY,await p.evaluate(()=>window.__rg.player.position.y)); } }
 await w(1200); R.bankSprung={maxY:+maxY.toFixed(2),decke:await p.evaluate(()=>window.__rg.room.H-2.15),amBoden:await p.evaluate(()=>window.__rg.onGround)};
 // Angestellte antippen (echter Tipp auf die Figur)
 const clerk=await p.evaluate(()=>{ const R=window.__rg.room, cam=window.__rg.dbg.camera, T=window.THREE; const o=R.tapTargets[0].obj; const v=o.getWorldPosition(new o.position.constructor()); v.y+=1.2; v.project(cam); const c=document.querySelector('#rg canvas')||document.querySelector('canvas'); const r=c.getBoundingClientRect(); return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}; });
 await p.touchscreen.tap(clerk.x,clerk.y); await w(500); R.angestellteTipp=await p.evaluate(()=>!!document.querySelector('.bk-start'));
 if(!R.angestellteTipp) await p.evaluate(()=>window.Welt2.bankUI('start'));
 // TEIL 2: 150 einzahlen mit dem Finger → nach 1 Minute 300
 const t0=await taler(); await tap('.bk-main .dep'); await w(300); R.zahlenfeld=!!(await p.$('.bk-keys')); for(const k of ['1','5','0']) await tap(`[data-key="${k}"]`); await tap('[data-key="ok"]'); await w(500);
 R.einzahlen150=t0-(await taler()); R.countdown=await txt('[data-count]'); await p.screenshot({path:`/tmp/r5_abholen_${dev}${EN?'_en':''}.png`});
 await p.evaluate(()=>window.Welt2._bank.setSec(57)); await p.waitForFunction(()=>{ const b=document.querySelector('[data-abholen]'); return b&&!b.disabled; },null,{timeout:20000}).catch(()=>{});
 const t1=await taler(); await tap('[data-abholen]'); await w(800); R.abholen150=(await taler())-t1;
 // TEIL 3: 800 → 1000
 await p.evaluate(()=>window.Welt2.bankUI('einzahlen')); for(const k of ['8','0','0']) await tap(`[data-key="${k}"]`); R.vorschau800=await txt('[data-dispx]'); await tap('[data-key="ok"]'); await w(300);
 await p.evaluate(()=>window.Welt2._bank.setSec(59)); await p.waitForFunction(()=>{ const b=document.querySelector('[data-abholen]'); return b&&!b.disabled; },null,{timeout:20000}).catch(()=>{});
 const t2=await taler(); await tap('[data-abholen]'); await w(800); R.abholen800=(await taler())-t2;
 // zu wenig
 await p.evaluate(()=>{ window.__rg.taler=400; window.Welt2.bankUI('einzahlen'); }); const t3=await taler(); for(const k of ['1','0','0','0']) await tap(`[data-key="${k}"]`); await tap('[data-key="ok"]'); await w(300); R.zuWenig={hinweis:await txt('[data-dispx]'),gleich:(await taler())===t3};
 // Raus 20×
 let ok=0; R.raus1=await out(); for(let i=0;i<20;i++){ await enterBank(); await p.waitForSelector('.bk-start',{timeout:5000}).catch(()=>{}); await w(i%4===0?700:100); if(await out()) ok++; } R.reinRaus20=ok;
 // TEIL 4: Sprünge draussen
 const jumpMax=async()=>{ const y0=await p.evaluate(()=>{ const y=window.__rg.player.position.y; window.__rg.jumpNow(); return y; }); let m=0; for(let k=0;k<200;k++){ await w(100); const s=await p.evaluate(()=>({y:window.__rg.player.position.y,g:window.__rg.onGround})); m=Math.max(m,s.y); if(k>5&&s.g) break; } return +(m-y0).toFixed(1); };
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(60,0,60); S.resetMove('t'); }); await w(800);
 R.normalSprung=await jumpMax();
 await p.evaluate(()=>window.__rg.superJump(600)); const sup=[]; let landOk=0; for(let i=0;i<10;i++){ const h=await jumpMax(); sup.push(h); if(await p.evaluate(()=>window.__rg.onGround)) landOk++; }
 R.superSprung={hoehen:sup,gelandet:landOk,unstuck:await p.evaluate(()=>window.__rg.unstuckN||0)}; await p.evaluate(()=>{ window.__rg.superT=0; });
 // TEIL 5: grosse Welt – jede Gegend besuchen
 const fpsNow=()=>p.evaluate(()=>{ let n=0, t0=performance.now(); return new Promise(r=>{ const f=()=>{ n++; if(performance.now()-t0<2000) requestAnimationFrame(f); else r(Math.round(n/2)); }; requestAnimationFrame(f); }); });
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(0,0,10); S.resetMove('t'); }); await w(1500); R.fpsZuhause=await fpsNow();
 const reg=await p.evaluate(()=>window.Gegenden.LIST.map(g=>({id:g.id,x:g.x,z:g.z}))); R.gegenden={}; const tw=await taler();
 for(const g of reg){ await p.evaluate(g=>{ const S=window.__rg; S.player.position.set(g.x+2,0,g.z+16); S.resetMove('t'); },g); await w(1500); const f=await p.evaluate(()=>{ let n=0, t0=performance.now(); return new Promise(r=>{ const f=()=>{ n++; if(performance.now()-t0<2000) requestAnimationFrame(f); else r(n/2); }; requestAnimationFrame(f); }); });
   R.gegenden[g.id]={fps:Math.round(f),y:+(await p.evaluate(()=>window.__rg.player.position.y)).toFixed(1)}; await p.screenshot({path:`/tmp/r5_${g.id}${EN?'_en':''}.png`}); }
 R.entdeckt=await p.evaluate(()=>Object.keys(window.Gegenden.found())); R.entdecktTaler=(await taler())-tw;
 // Myna-Pfeil zu einer Gegend
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(0,0,8); S.resetMove('t'); }); await w(500);
 // Pilz-Sprung: auf einen Pilzhut stellen
 // Version im Elternbereich
 R.version=await p.evaluate(()=>{ const m=document.querySelector('meta[name="myna-version"]'); return m&&m.content; });
 R.talerStimmt=await p.evaluate(()=>{ const t=document.querySelector('#rg-taler'); return t&&+(t.innerText.match(/\d+/)||[0])[0]===window.__rg.taler; });
 H.log(R); };
