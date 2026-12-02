module.exports=async H=>{ const {p1}=H; const p=p1; const R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); window.__rg.earnTaler(500,'Test'); });
 // zur Bank laufen (Tür), Knopf «Rein»
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(44,0,13.5); S.yaw=Math.PI; S.pitch=.3; }); await p.waitForTimeout(1500); await p.evaluate(()=>{ document.querySelectorAll('#rg-banner').forEach(e=>e.style.display='none'); }); await p.screenshot({path:'/tmp/bank_aussen.png'});
 R.siteBtn=await p.$eval('#rg-site',e=>!e.hidden&&e.textContent); await tap('#rg-site'); await p.waitForTimeout(1800); R.imRaum=await p.evaluate(()=>window.__rg.room&&window.__rg.room.id);
 await p.screenshot({path:'/tmp/bank_innen1.png'});
 // laufen im Raum (Joystick)
 const pos0=await p.evaluate(()=>({...window.__rg.player.position})); await p.evaluate(()=>{ window.__rg.joy={x:0,y:-1}; }); await p.waitForTimeout(800); await p.evaluate(()=>{ window.__rg.joy={x:0,y:0}; }); const pos1=await p.evaluate(()=>({...window.__rg.player.position})); R.laeuft=Math.hypot(pos1.x-pos0.x,pos1.z-pos0.z).toFixed(2);
 // zum Schalter
 await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x,0,Rm.z-1.6); S.yaw=0; }); await p.waitForTimeout(600); R.act=await p.$eval('#w2-act',e=>!e.hidden&&e.textContent);
 await p.screenshot({path:'/tmp/bank_innen2.png'});
 await tap('#w2-act'); await p.waitForTimeout(500); R.ui=await p.$eval('.bk-ov',e=>e.innerText.replace(/\s+/g,' ').slice(0,200));
 // Sparen 100
 await p.evaluate(()=>document.querySelector('[data-tab="sparen"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(300); const t0=await p.evaluate(()=>window.__rg.taler);
 await p.evaluate(()=>document.querySelector('[data-spar="100"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(300); R.nachSparen=(await p.evaluate(()=>window.__rg.taler))-t0; R.buch=await p.$eval('.bk-ov',e=>e.innerText.replace(/\s+/g,' ').slice(0,260));
 await p.screenshot({path:'/tmp/bank_buch.png'});
 // zweite Einlage geht nicht; Höchstbetrag
 H.log(R); await tap('.bk-tabs [data-tab="sparen"]'); await p.waitForTimeout(300); R.zweite=await p.evaluate(()=>{ const o=document.querySelector('.bk-ov'); return o?o.innerText.includes('Tresor'):'kein Fenster'; });
 // 10 Aufgaben gelöst → Abholen
 H.log('Z',R.zweite); await p.evaluate(()=>{ for(let i=0;i<10;i++) window.Welt2.lernOk(); window.Welt2.bankUI('buch'); }); await p.waitForTimeout(300); const t1=await p.evaluate(()=>window.__rg.taler);
 await p.evaluate(()=>document.querySelector('[data-abholen]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(800); R.abgeholt=(await p.evaluate(()=>window.__rg.taler))-t1; R.konto=await p.$eval('.bk-ov',e=>e.innerText.replace(/\s+/g,' ').slice(0,200));
 await p.screenshot({path:'/tmp/bank_regen.png'});
 // Geld holen (Mikrofon simuliert «richtig»)
 await p.evaluate(()=>{ window.__mode='right'; window.__rg.mic='ok'; window.Pruef.ask=()=>Promise.resolve(true); class HSR{ start(){ setTimeout(()=>{ const w=window.__srHint||'x'; const r=[[{transcript:w}]]; r[0].isFinal=true; this.onstart&&this.onstart(); this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },200); } stop(){} abort(){} } window.SpeechRecognition=window.webkitSpeechRecognition=HSR; window.__rg.noMic=false; document.querySelectorAll('.rg-shop').forEach(e=>e.remove()); window.Welt2.bankUI('holen'); }); const t2=await p.evaluate(()=>window.__rg.taler);
 await p.evaluate(()=>document.querySelector('[data-holen]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 for(let i=0;i<60;i++){ await p.waitForTimeout(500); const pf=await p.$('.pf-ov'); if(pf){ await p.evaluate(()=>{ const ov=document.querySelector('.pf-ov'); if(!ov) return; const b=[...ov.querySelectorAll('button')].find(b=>b.dataset.ok==='1'||b.classList.contains('ok')); if(b) b.click(); else ov.querySelector('button')?.click(); }); } if(await p.$('[data-weiter]')) break; }
 R.holenPlus=(await p.evaluate(()=>window.__rg.taler))-t2; R.holenText=await p.$eval('.bk-ov',e=>e.innerText.replace(/\s+/g,' ').slice(0,160)).catch(()=>null);
 // raus
 await p.evaluate(()=>document.querySelectorAll('.rg-shop').forEach(e=>e.remove())); await p.evaluate(()=>{ const S=window.__rg, Rm=S.room; S.player.position.set(Rm.x,0,Rm.z+Rm.D/2-1.0); }); await p.waitForTimeout(500); R.exitBtn=await p.$eval('#w2-act',e=>e.textContent); await tap('#w2-act'); await p.waitForTimeout(1200);
 R.draussen=await p.evaluate(()=>({room:!!window.__rg.room,x:+window.__rg.player.position.x.toFixed(1),z:+window.__rg.player.position.z.toFixed(1)}));
 H.log(R); };
