module.exports=async H=>{ const {p1}=H; const p=p1; const R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); document.querySelectorAll('#rg-banner').forEach(e=>e.style.display='none'); window.__mode='right'; window.__rg.mic='ok'; });
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(-30,0,-8.5); S.yaw=Math.PI; }); await p.waitForTimeout(1200); await p.screenshot({path:'/tmp/fb_platz.png'}); R.btn=await p.$eval('#rg-site',e=>!e.hidden&&e.textContent);
 const t0=await p.evaluate(()=>window.__rg.taler), time0=await p.evaluate(()=>window.__rg.t); await tap('#rg-site'); await p.waitForTimeout(3500); await p.screenshot({path:'/tmp/fb_1.png'});
 // Treffer: richtigen Buchstaben antippen (aus Wort-HUD «next»)
 let shots=0; for(let i=0;i<400;i++){ const st=await p.evaluate(()=>{ const n=document.querySelector('.mw-word .next'); const t=document.querySelectorAll('.fb-t'); const end=document.querySelector('.mw-end'); return {next:n&&n.textContent,t:t.length,end:!!end}; }); if(st.end) break;
   if(st.t){ const ok=await p.evaluate(()=>{ const Rm=window.__rg.room; const want=document.querySelector('.mw-word .next').textContent.toUpperCase(); const goal=Rm.goal; const boards=goal.children.filter(c=>c.userData&&c.userData.c); const i=boards.findIndex(b=>b.userData.c.toUpperCase()===want||b.userData.c[0].toUpperCase()===want[0]); const bs=document.querySelectorAll('.fb-t'); (bs[i>=0?i:0]).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return i; }); shots++; if(shots===2) await p.screenshot({path:'/tmp/fb_2.png'}); if(shots>40) break; }
   await p.waitForTimeout(700); }
 R.shots=shots; R.end=await p.$eval('.mw-end',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null); R.plus=(await p.evaluate(()=>window.__rg.taler))-t0; R.uhrSteht=+(await p.evaluate(()=>window.__rg.t)-time0).toFixed(1);
 R.pokale=await p.evaluate(()=>window.Pokale.list().map(x=>x.s+':'+x.p)); await p.screenshot({path:'/tmp/fb_end.png'});
 await tap('.mw-ok'); await p.waitForTimeout(1300); R.zurueck=await p.evaluate(()=>({room:!!window.__rg.room,mini:!!window.__rg.mini,z:+window.__rg.player.position.z.toFixed(1)}));
 H.log(R); };
