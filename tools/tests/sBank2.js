// Bank-Auftrag 04.12.2026 (Ryan): Raus immer möglich, Einzahlen/Abholen, Zahlenfeld, Wartezeit, kein «schnell/fast»-Mix
// Start: node run.js sBank2.js   ·   Englisch: Q='?lang=en' node run.js sBank2.js
module.exports=async H=>{ const p=H.p1, R={}, EN=(process.env.Q||'').includes('en'); const pd=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 const txt=s=>p.$eval(s,e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null), w=ms=>p.waitForTimeout(ms);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await pd('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); window.Welt2._bank.reset(); window.__rg.earnTaler(400,'Test'); });
 const taler=()=>p.evaluate(()=>window.__rg.taler), inRoom=()=>p.evaluate(()=>window.__rg.room&&window.__rg.room.id);
 const enterBank=async()=>{ await p.evaluate(()=>window.Welt2.enter('bank')); await p.waitForFunction(()=>window.__rg.room&&window.__rg.room.id==='bank'&&!document.querySelector('#w2-exit').hidden,null,{timeout:8000}); };
 // Tempo-Anzeige: nach einem gesprochenen Wort draussen eine Anzeige in einer Sprache, in der Bank weg
 await H.talk(p,'right'); await w(400); R.boostDraussen=await txt('#rg-boost');
 // 1) 20× rein/raus
 const t0=await taler(); let ok=0;
 for(let i=0;i<20;i++){ await enterBank(); if(i===3){ await p.evaluate(()=>window.Welt2.bankUI('einzahlen')); } if(i===5){ await p.evaluate(()=>window.Welt2.bankUI('abholen')); }
   await pd('#w2-exit'); await p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000}).then(()=>ok++).catch(()=>{}); await w(150); }
 R.reinRaus20=ok; R.vorTuer=await p.evaluate(()=>({x:+window.__rg.player.position.x.toFixed(1),z:+window.__rg.player.position.z.toFixed(1)})); R.talerGleich=(await taler())===t0;
 // Raus während einer laufenden Aufgabe (Taler verdienen)
 await enterBank(); R.boostInBank=await p.evaluate(()=>document.querySelector('#rg-boost').hidden); R.exitText=await txt('#w2-exit');
 await p.evaluate(()=>window.Welt2.bankUI('holen')); await pd('[data-holen]'); await p.waitForFunction(()=>!!(document.querySelector('.pf-ov')||window.__rg.talk),null,{timeout:12000}).catch(()=>{}); R.aufgabeOffen=await p.evaluate(()=>!!(document.querySelector('.pf-ov')||window.__rg.talk));
 await pd('#w2-exit'); await p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000}).then(()=>R.rausWaehrendAufgabe=true).catch(()=>R.rausWaehrendAufgabe=false); await w(2500);
 R.nachAufgabeKeinFenster=await p.evaluate(()=>!document.querySelector('.rg-shop.w2,.pf-ov'));
 // 2) Schalter: zwei grosse Knöpfe
 await enterBank(); await p.evaluate(()=>window.Welt2.bankUI()); R.schalter=await txt('.bk-main'); await p.screenshot({path:'/tmp/bk2_schalter'+(EN?'_en':'')+'.png'});
 // 4) Eintippen: zu viel (1000 bei 400) → Hinweis, nichts abgezogen
 const tA=await taler(); await pd('.bk-main .dep'); await w(200); for(const k of ['1','0','0','0']) await pd(`[data-key="${k}"]`); await pd('[data-key="ok"]'); await w(300);
 R.zuWenig={hinweis:await txt('[data-dispx]'),unveraendert:(await taler())===tA}; await p.screenshot({path:'/tmp/bk2_zuwenig'+(EN?'_en':'')+'.png'});
 // Löschen + eigene Zahl 4-0-0? Kind hat tA; nimm 150 per Tastatur
 for(let i=0;i<4;i++) await pd('[data-key="del"]'); for(const k of ['1','5','0']) await pd(`[data-key="${k}"]`); R.anzeige=await txt('.bk-disp'); await pd('[data-key="ok"]'); await w(400);
 R.eingezahlt=tA-(await taler()); R.abholen=await txt('.bk-ov'); await p.screenshot({path:'/tmp/bk2_abholen'+(EN?'_en':'')+'.png'});
 const c1=await txt('[data-count]'); await w(3200); const c2=await txt('[data-count]'); R.countdown=[c1,c2];
 // 5) Wartezeit: Spielzeit vorspulen (59 s) → nach 1-2 s fertig
 await p.evaluate(()=>{ const k='luno.bank.spar'; }); await p.evaluate(()=>{ const s=window.Welt2.spar(); s.sec=59; window.__rg.store&&0; });
 await p.evaluate(()=>{ const st=window.__rg; }); R.ready=await p.waitForFunction(()=>{ const b=document.querySelector('[data-abholen]'); return b&&!b.disabled; },null,{timeout:70000}).then(()=>true).catch(()=>false);
 const tB=await taler(); await pd('[data-abholen]'); await w(800); R.zurueck=(await taler())-tB;
 // Abkürzungs-Knopf füllt nur das Feld
 await p.evaluate(()=>window.Welt2.bankUI('einzahlen')); await pd('[data-spar="50"]'); R.abkuerzung=await txt('[data-disp]'); R.abkuerzungNichtsAbgezogen=(await taler())===tB+R.zurueck;
 // Höchstbetrag
 await p.evaluate(()=>{ window.__rg.earnTaler(2000,'Test'); window.Welt2.bankUI('einzahlen'); }); for(const k of ['1','5','0','0']) await pd(`[data-key="${k}"]`); const tC=await taler(); await pd('[data-key="ok"]'); R.max=(await taler())===tC;
 // 3) keine «schnell»/«fast»-Knöpfe/Mischung irgendwo sichtbar
 R.schnellFast=await p.evaluate(en=>{ const bad=en?/\bschnell/i:/\bfast\b/i; return [...document.querySelectorAll('button,#rg-boost')].filter(e=>e.offsetParent&&bad.test(e.innerText)).map(e=>e.innerText.slice(0,40)); },EN);
 // Shops: Taler stimmen (Anzeige = Zustand)
 await pd('#w2-exit'); await p.waitForFunction(()=>!window.__rg.room,null,{timeout:8000}); await w(400); R.talerAnzeige=await p.evaluate(()=>{ const t=document.querySelector('#rg-taler'); return {hud:t&&t.innerText.match(/\d+/)?.[0],state:window.__rg.taler}; });
 H.log(R); };
