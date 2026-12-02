// Gesamtauftrag Teil 1: Wunsch-Stern neu – grosser Wunsch nach 5 Wörtern, ehrliche Taler-Zahl, Autos per Wunsch, gemerkter grosser Wunsch, Synonyme
module.exports=async H=>{ const {p1}=H; const p=p1; const R={}; const tap=s=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },s);
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await tap('.rg-pick button[data-m="7"]'); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),400); localStorage.setItem('luno.wunsch.aus','0'); const Orig=window.SpeechRecognition;
   class WishSR{ start(){ const w=window.__wishSay; setTimeout(()=>{ if(w==null){ this.onend&&this.onend(); return; } const r=[[{transcript:w}]]; r[0].isFinal=true; this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },250); } stop(){} abort(){} }
   window.SpeechRecognition=WishSR; window.webkitSpeechRecognition=WishSR; window.__rg.mic="ok"; });
 const ov=()=>p.$eval('.ws-ov:last-child',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 const sayWish=async t=>{ await p.evaluate(t=>{ window.__wishSay=t; },t); await p.click('.ws-ov .ws-mic'); await p.waitForTimeout(800); };
 const taler=()=>p.evaluate(()=>window.__rg.taler!=null?window.__rg.taler:(window.__rg.getTaler?window.__rg.getTaler():null));
 const owned=()=>p.evaluate(()=>window.__rg.owned.slice());
 const closeAll=async()=>{ for(let i=0;i<3;i++){ const r=await p.evaluate(()=>{ const e=document.querySelector('.ws-ov'); if(!e) return 'zu'; const c=e.querySelector('.ws-card'); if(c){ c.click(); return 'karte'; } const k=e.querySelector('[data-cards]'); if(k){ k.click(); return 'karten'; } const l=e.querySelector('[data-later]'); if(l){ l.click(); return 'spaeter'; } return 'nichts'; }); if(r==='zu') return; await p.waitForTimeout(250); } };
 // Erkennung (nur feste Listen, tolerant)
 R.match=await p.evaluate(async()=>{ const W=window.Wunsch, o={}; for(const t of ['ich will ein auto','ein gratis Auto','free car','a car','I want a car','tausend Taler','1000 Taler','zweihundertfünfzig Taler','two hundred fifty coins','alles','ich möchte den Helmm','Sonnenbrile','i want the ufo']){ const m=await W.match(t); o[t]=m.auto?'AUTO':m.taler?'TALER '+m.amount:m.alles?'ALLES':m.item?m.item.id:'?'; } return o; });
 H.log('Schritt 1',R); // 1) kleiner Wunsch: «1000 Taler» → Myna nennt 1000 und die Grenze 250, Ja → genau 250
 const t0=await taler(); await p.evaluate(()=>{ window.Wunsch.earn('klein'); }); await p.waitForSelector('.ws-ov .ws-mic'); await sayWish('Ich will 1000 Taler'); R.talerKlein=await ov(); await p.click('.ws-ov .ja'); await p.waitForTimeout(500); R.talerKleinPlus=(await taler())-t0;
 H.log('Schritt 2',R); // 2) «Ich will ein Auto» → Auswahl → günstiges Auto antippen → gehört dem Kind
 const o0=await owned(); await p.evaluate(()=>{ window.Wunsch.earn('klein'); }); await p.waitForSelector('.ws-ov .ws-mic'); await sayWish('ich will ein Auto'); R.autoFrage=await ov(); R.autoKarten=await p.$$eval('.ws-ov .ws-card',x=>x.map(e=>e.innerText.replace(/\s+/g,' ')));
 const cheap=await p.$$eval('.ws-ov .ws-card',x=>x.findIndex(e=>{ const m=e.innerText.match(/(\d+)\s*Taler/); return m&&+m[1]<=250; })); await p.click(`.ws-ov .ws-card[data-i="${cheap}"]`); await p.waitForTimeout(500); R.autoNeu=(await owned()).filter(k=>!o0.includes(k));
 H.log('Schritt 3',R); // 3) zu grosser Wunsch («UFO») beim kleinen Wunsch → ehrlich gemerkt, dann kleiner Wunsch
 await p.evaluate(()=>{ window.Wunsch.earn('klein'); }); await p.waitForSelector('.ws-ov .ws-mic'); await sayWish('Ich will das Ufo'); R.ufoGemerkt=await ov(); await p.click('.ws-ov [data-ok]'); await p.waitForTimeout(300); R.danachKlein=await ov(); await closeAll(); await p.waitForTimeout(300);
 R.hud=await p.$eval('#rg-wish',e=>e.innerText);
 H.log('Schritt 4',R); // 4) 5 richtige Wörter → gemerkter Wunsch wird automatisch erfüllt
 const before=await owned(); for(let i=0;i<5;i++){ await p.evaluate(()=>{ window.__rg.wishEarn(); }); await p.waitForSelector('.ws-ov',{timeout:8000}); await p.waitForTimeout(300); if(i===4) R.nachFuenf=await p.evaluate(()=>document.querySelector('#rg-banner').innerText); await closeAll(); await p.waitForTimeout(400); }
 R.ufoDa=(await owned()).includes('ufo')&&!before.includes('ufo');
 H.log('Schritt 5',R); // 5) nächste 5 Wörter ohne gemerkten Wunsch → GROSSER Wunsch, «1000 Taler» → genau 1000
 for(let i=0;i<4;i++){ await p.evaluate(()=>{ window.__rg.wishEarn(); }); await p.waitForSelector('.ws-ov'); await closeAll(); await p.waitForTimeout(300); }
 await p.evaluate(()=>{ window.__rg.wishEarn(); }); await p.waitForSelector('.ws-ov .ws-mic'); R.grossTitel=await ov(); const t1=await taler(); await sayWish('tausend Taler'); R.grossTaler=await ov(); await p.click('.ws-ov .ja'); await p.waitForTimeout(500); R.grossPlus=(await taler())-t1;
 H.log('Schritt 6',R); // 6) «alles» → eine Sache
 await p.evaluate(()=>{ window.Wunsch.earn('klein'); }); await p.waitForSelector('.ws-ov .ws-mic'); await sayWish('alles'); R.alles=await ov(); await closeAll();
 H.log('Schritt 7',R); // 7) Wunsch-Stern oben antippen → «Meine Wünsche» mit Fortschritt
 await tap('#rg-wish'); await p.waitForTimeout(400); R.panel=await ov(); await p.click('.ws-ov [data-x]');
 H.log(R); };
