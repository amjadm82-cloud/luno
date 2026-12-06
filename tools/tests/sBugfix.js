// BUGFIX-PAKET 06.12.2026: Kaufen (Skateshop + Autohaus), Hängenbleiben (Super-Sprung, Pause-Wächter, Auto-Hilfe), Fehlerprotokoll, Version
// node run.js sBugfix.js no phonep   (auch: phone, ipad, ipadp, tab; Englisch: Q='?lang=en')
module.exports=async H=>{ const p=H.p1, R={}, dev=process.argv[4]||'tab', EN=(process.env.Q||'').includes('en'), w=ms=>p.waitForTimeout(ms);
 const pd=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 const tap=async s=>{ const b=await p.$(s); if(!b) return 'fehlt'; await b.scrollIntoViewIfNeeded().catch(()=>{}); const bb=await b.boundingBox(); if(!bb) return 'unsichtbar'; const x=bb.x+bb.width/2, y=bb.y+bb.height/2;
   const top=await p.evaluate(([x,y])=>{ const e=document.elementFromPoint(x,y); return e?(e.id||e.className||e.tagName):''; },[x,y]); await p.touchscreen.tap(x,y); return top; }; // echter Finger-Tipp; meldet, was oben liegt
 const st=()=>p.evaluate(()=>({taler:window.__rg.taler,room:window.__rg.room&&window.__rg.room.id,pokale:(window.Pokale&&Pokale.list?Pokale.list().length:0)}));
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await pd('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); });
 R.version=await p.evaluate(()=>{ const m=document.querySelector('meta[name="myna-version"]'); return m&&m.content; });
 const enter=async id=>{ await p.evaluate(id=>window.Welt2.enter(id),id); await p.waitForFunction(id=>window.__rg.room&&window.__rg.room.id===id,id,{timeout:8000}); await w(700); await p.evaluate(()=>document.querySelectorAll('.rg-shop.w2').forEach(e=>e.remove())); };
 const card=async id=>{ await p.evaluate(id=>{ const R=window.__rg.room; const sp=R.spots.find(s=>s.id===id); sp.fn(); },id); await w(400); };
 // ---------- A) Skateshop: genug Taler → Kaufen, bleibt im Laden
 await p.evaluate(()=>{ window.__rg.taler=0; window.__rg.earnTaler(200,'Test'); }); await enter('skate'); await card('board-blitz');
 R.raushiddenBeiFenster=await p.evaluate(()=>document.querySelector('#w2-exit').hidden);
 let s0=await st(); R.skateTippAuf=await tap('.rg-shop.w2 [data-buy]'); await w(600); let s1=await st();
 R.skateKauf={abgezogen:s0.taler-s1.taler,imLaden:s1.room==='skate',besitz:await p.evaluate(()=>JSON.stringify(localStorage).includes('blitz'))}; await p.screenshot({path:`/tmp/bf_skate_${dev}.png`});
 await p.evaluate(()=>window.Welt2._.closeUI()); await w(300); R.rausWiederDa=await p.evaluate(()=>!document.querySelector('#w2-exit').hidden);
 // zu wenig Taler (Regenbogen 300)
 await card('board-regenbogen'); R.skateKnopfZuWenig=await p.$eval('.rg-shop.w2 [data-buy]',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null); s0=await st(); await tap('.rg-shop.w2 [data-buy]'); await w(500); s1=await st();
 R.skateZuWenig={talerGleich:s0.taler===s1.taler,imLaden:s1.room==='skate',fensterNochDa:await p.evaluate(()=>!!document.querySelector('.rg-shop.w2'))};
 await p.evaluate(()=>window.Welt2._.closeUI()); await pd('#w2-exit'); await p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000});
 // ---------- A) Autohaus
 const cars=await p.evaluate(()=>{ const V=window.__rg.VEH||{}; return null; });
 await p.evaluate(()=>{ window.__rg.taler=0; window.__rg.earnTaler(150,'Test'); }); await enter('carshop');
 const list=await p.evaluate(()=>window.__rg.room.spots.filter(s=>/^car-/.test(s.id)).map(s=>s.id.slice(4)));
 const info=await p.evaluate(ks=>ks.map(k=>{ const c=window.__rg.room.cars.find(c=>c.k===k); return k; }),list);
 const V=await p.evaluate(()=>{ const out={}; for(const sp of window.__rg.room.spots) if(/^car-/.test(sp.id)){ const k=sp.id.slice(4); out[k]=1; } return out; });
 const prices=await p.evaluate(ks=>{ const o={}; const VEH=window.Welt2&&window.__rgVEH; return o; },list);
 // teures Auto (zu wenig Taler)
 const pick=await p.evaluate(ks=>{ const A=window.__rg; const VEH=A.dbgVEH||null; return ks; },list);
 const meta=await p.evaluate(ks=>ks.map(k=>({k,price:(window.MYNA_VEH&&MYNA_VEH[k]&&MYNA_VEH[k].price)})),list);
 // Preise über das Karten-Fenster lesen
 let expensive=null, cheap=null, free=null; await p.evaluate(()=>{ window.__rg.spoken=0; });
 for(const k of list){ await card('car-'+k); const t=await p.$eval('.rg-shop.w2 [data-buy], .rg-shop.w2 button.close',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>''); await p.evaluate(()=>window.Welt2._.closeUI());
   if(/Wörter|words/.test(t)&&!free) free=k; else if(/noch|need/.test(t)&&!expensive) expensive=k; else if(/Kaufen|Buy/.test(t)&&!cheap) cheap=k; if(free&&expensive&&cheap) break; }
 R.autos={cheap,expensive,free};
 if(expensive){ await card('car-'+expensive); s0=await st(); const tagVor=await p.evaluate(k=>{ const c=window.__rg.room.cars.find(c=>c.k===k); return c&&c.tag.material.map&&c.tag.material.map.uuid; },expensive); await tap('.rg-shop.w2 [data-buy]'); await w(600); s1=await st();
   R.autoZuWenig={talerGleich:s0.taler===s1.taler,keinPokal:s0.pokale===s1.pokale,keinDeins:await p.evaluate(([k,u])=>{ const c=window.__rg.room.cars.find(c=>c.k===k); return !c||c.tag.material.map.uuid===u; },[expensive,tagVor]),nichtBesitz:await p.evaluate(k=>!window.__rg.owned.includes(k),expensive),imLaden:s1.room==='carshop'}; await p.evaluate(()=>window.Welt2._.closeUI()); }
 if(free){ await p.evaluate(()=>{ window.__rg.spoken=0; }); await card('car-'+free); R.gratisKnopf=await p.$eval('.rg-shop.w2 [data-buy]',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null); s0=await st(); await tap('.rg-shop.w2 [data-buy]'); await w(500); s1=await st();
   R.gratisZuWenig={keinPokal:s0.pokale===s1.pokale,nichtBesitz:await p.evaluate(k=>!window.__rg.owned.includes(k),free)}; await p.evaluate(()=>window.Welt2._.closeUI()); }
 if(cheap){ await card('car-'+cheap); s0=await st(); R.autoTippAuf=await tap('.rg-shop.w2 [data-buy]'); await w(900); s1=await st();
   R.autoKauf={abgezogen:s0.taler-s1.taler,besitz:await p.evaluate(k=>window.__rg.owned.includes(k),cheap),pokal:s1.pokale-s0.pokale,imLaden:s1.room==='carshop'}; }
 await p.evaluate(()=>window.Welt2._.closeUI()); await pd('#w2-exit'); await p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000}).catch(()=>{});
 // ---------- B1) 20× Super-Sprung an verschiedenen Orten → Landung ≤ ca. 5 s, danach laufen + springen
 await p.evaluate(()=>window.__rg.superJump(900)); const spots=[[44,21],[24,17],[-12,20],[0,7],[-30,12],[60,60],[30,-30],[-60,40],[12,-26],[-30,-9],[90,-20],[-20,-200],[160,-130],[-120,95],[230,120],[-240,-120],[5,30],[-5,-15],[70,10],[0,-60]];
 const jumps=[]; for(const [x,z] of spots){ await p.evaluate(([x,z])=>{ const S=window.__rg; S.player.position.set(x,0,z); S.resetMove('test'); },[x,z]); await w(500);
   const r=await p.evaluate(async()=>{ const S=window.__rg, pp=S.player.position, y0=pp.y; S.jumpNow(); const t0=performance.now(); let top=y0; while(performance.now()-t0<12000){ await new Promise(r=>setTimeout(r,100)); top=Math.max(top,pp.y); if(performance.now()-t0>400&&S.onGround) break; }
     const land=(performance.now()-t0)/1000; const x0=pp.x; S.joy={x:0,y:-1}; await new Promise(r=>setTimeout(r,700)); S.joy={x:0,y:0}; const moved=Math.abs(pp.x-x0)+0; const y1=pp.y; S.jumpNow(); await new Promise(r=>setTimeout(r,250)); return {h:+(top-y0).toFixed(1),land:+land.toFixed(1),geht:S.onGround!==undefined,springt:pp.y>y1+.3}; });
   jumps.push(r); }
 R.superSprung={max:Math.max(...jumps.map(j=>j.h)),landeZeitMax:Math.max(...jumps.map(j=>j.land)),alleGelandet:jumps.every(j=>j.land<11),springtDanach:jumps.filter(j=>j.springt).length};
 // «Landen»-Knopf: hoch springen, Knopf erscheint, drücken → schneller unten
 await p.evaluate(()=>{ const S=window.__rg; S.player.position.set(60,0,60); S.resetMove('test'); }); await w(400);
 R.landen=await p.evaluate(async()=>{ const S=window.__rg; S.jumpNow(); let seen=false; for(let i=0;i<30;i++){ await new Promise(r=>setTimeout(r,100)); if(!document.querySelector('#rg-land').hidden){ seen=true; break; } } const t0=performance.now(); document.querySelector('#rg-land').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); while(!S.onGround&&performance.now()-t0<10000) await new Promise(r=>setTimeout(r,50)); return {knopf:seen,unten:+((performance.now()-t0)/1000).toFixed(1)}; });
 await p.evaluate(()=>{ window.__rg.superT=0; });
 // ---------- B2) Pause-Wächter: Welt hängt pausiert ohne Mini-Spiel → läuft nach ~3 s weiter
 R.pauseWaechter=await p.evaluate(async()=>{ const S=window.__rg; S.paused=true; const t0=performance.now(); while(S.paused&&performance.now()-t0<8000) await new Promise(r=>setTimeout(r,100)); return {frei:!S.paused,s:+((performance.now()-t0)/1000).toFixed(1)}; });
 // Mini-Spiel bricht beim Start ab (Fehler) → Welt läuft sofort weiter
 R.skateFehler=await p.evaluate(async()=>{ const S=window.__rg, orig=Skate.start; Skate.start=()=>{ throw new Error('Test-Absturz'); }; try{ window.Welt2.startStreet&&window.Welt2.startStreet(); }catch(e){} await new Promise(r=>setTimeout(r,400)); Skate.start=orig; return {pausiert:S.paused,sichtbar:document.querySelector('#rg').style.visibility!=="hidden"}; });
 // Rennen: Auswahl mit ✕ abbrechen
 R.rennenAbbruch=await p.evaluate(async()=>{ const S=window.__rg; S.startRace&&S.startRace(); await new Promise(r=>setTimeout(r,800)); const x=document.querySelector('.rc [data-x], .rc .x, .rc button.close'); if(x) x.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})), x.click&&x.click(); else document.querySelectorAll('.rc').forEach(e=>e.remove()); const t0=performance.now(); while(S.paused&&performance.now()-t0<6000) await new Promise(r=>setTimeout(r,100)); return {frei:!S.paused,s:+((performance.now()-t0)/1000).toFixed(1)}; });
 // ---------- B4) Automatische Hilfe: Joystick 4 s gedrückt, Figur kommt nicht vom Fleck (zwischen Wänden eingesperrt)
 R.autoHilfe=await p.evaluate(async()=>{ const S=window.__rg, pp=S.player.position; pp.set(150,0,150); S.resetMove('test'); const sx=150, sz=150; for(let x=sx-2;x<=sx+2;x++) for(let z=sz-2;z<=sz+2;z++) if(Math.abs(x-sx)===2||Math.abs(z-sz)===2) for(let y=0;y<14;y++) S.dbg.siteSolid.add(x+','+y+','+z);
   S.joy={x:0,y:-1}; const t0=performance.now(); let helped=false; while(performance.now()-t0<9000){ await new Promise(r=>setTimeout(r,200)); if(Math.hypot(pp.x-sx,pp.z-sz)>2.5){ helped=true; break; } } S.joy={x:0,y:0};
   for(let x=sx-2;x<=sx+2;x++) for(let z=sz-2;z<=sz+2;z++) for(let y=0;y<14;y++) S.dbg.siteSolid.delete(x+','+y+','+z); return {befreit:helped,s:+((performance.now()-t0)/1000).toFixed(1)}; });
 // ---------- B5) Fehlerprotokoll + Knopf
 R.protokoll=await p.evaluate(()=>{ const L=window.MYNA_LOG(); return {n:L.length,arten:[...new Set(L.map(e=>e.k))]}; });
 R.knopfFehlerbericht=await p.evaluate(()=>!!document.querySelector('#p-log'));
 R.startVersion=await p.evaluate(()=>document.querySelector('#ver-tag')&&document.querySelector('#ver-tag').textContent);
 H.log(R); };
