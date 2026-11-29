// Teil D: Wunsch-Stern – ganzes Wort richtig gesprochen → Wunsch; «Helm» sagen → Ja → Helm gratis, Taler unverändert; «UFO» beim kleinen Wunsch → Hinweis;
// «alles» → «Such dir eine Sache aus»; Paket fertig → grosser Wunsch (UFO); ohne Mikrofon 3 Karten; «Später» und «Meine Wünsche»; Eltern können ausschalten
module.exports=async H=>{ const {p1}=H; const R={}; const p=p1; const tap=(sel)=>p.evaluate(s=>{ const e=document.querySelector(s); if(!e) return false; e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return true; },sel);
 await p.waitForSelector('.rg-pick button[data-m="3"]',{timeout:40000}); await tap('.rg-pick button[data-m="3"]'); await p.waitForFunction(()=>window.__rg.phase==='day'&&window.__rg.word,null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),500);  const Orig=window.SpeechRecognition;
   class WishSR{ constructor(){ this.o=new Orig(); } start(){ if(window.__wishSay!=null){ const w=window.__wishSay; setTimeout(()=>{ const r=[[{transcript:w}]]; r[0].isFinal=true; this.onresult&&this.onresult({results:r}); this.onend&&this.onend(); },300); return; } const o=this.o; ['onstart','onresult','onerror','onend'].forEach(k=>o[k]=(...a)=>this[k]&&this[k](...a)); o.lang=this.lang; o.start(); } stop(){ try{ this.o.stop(); }catch(e){} } abort(){ try{ this.o.abort(); }catch(e){} } }
   window.SpeechRecognition=WishSR; window.webkitSpeechRecognition=WishSR; window.__rg.mic="ok"; });
 const ov=()=>p.$eval('.ws-ov:last-child',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 const sayWish=async t=>{ await p.evaluate(t=>{ window.__wishSay=t; },t); await p.click('.ws-mic'); await p.waitForTimeout(900); };
 // 1) Wort fertig + richtig gesprochen → Wunsch
 await p.evaluate(()=>{ window.__wishSay=null; const S=window.__rg; S.forceTalk={text:'hund',id:'X1',letter:false,emoji:'🐶',wish:true}; });
 await H.talk(p,'right'); await p.waitForSelector('.ws-ov',{timeout:8000}); R.trigger=await ov();
 const t0=await p.evaluate(()=>window.__rg.taler);
 await sayWish('ich will den Helm'); R.confirm=await ov(); await p.click('.ws-btn.ja'); await p.waitForTimeout(800);
 R.helm=await p.evaluate(()=>{ const c=Figur.load(); return {owned:!!(c.owned&&c.owned.helm),on:!!(c.on&&c.on.helm)}; }); R.talerUnchanged=t0===(await p.evaluate(()=>window.__rg.taler));
 await p.screenshot({path:'/tmp/fg/wunsch-helm.png'});
 // 2) UFO beim kleinen Wunsch
 await p.evaluate(()=>{ window.__rg.bigWish=false; window.__rg.store&&0; }); await p.evaluate(()=>{ Wunsch.earn('klein'); }); await p.waitForSelector('.ws-mic'); await sayWish('ein UFO'); R.ufoSmall=await ov(); R.ufoCards=await p.$$eval('.ws-ov .ws-card',x=>x.length);
 await p.screenshot({path:'/tmp/fg/wunsch-ufo.png'});
 // 3) «Später» → Meine Wünsche
 await p.click('.ws-ov [data-later]'); await p.waitForTimeout(500); R.offen=await p.evaluate(()=>Wunsch.offen()); R.hud=await p.$eval('#rg-wish',e=>[!e.hidden,e.textContent]);
 // 4) alles
 await p.evaluate(()=>{ Wunsch.earn('klein'); }); await p.waitForSelector('.ws-mic'); await sayWish('ich will alles'); R.alles=await ov(); await p.click('.ws-ov [data-later]'); await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('#rg-wish').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForSelector('.ws-list'); R.list=await ov(); await p.click('.ws-list [data-i="0"]'); await p.waitForSelector('.ws-mic'); R.fromList=await ov(); await p.click('.ws-ov [data-cards]'); await p.waitForSelector('.ws-card'); await p.click('.ws-card[data-i="0"]'); await p.waitForTimeout(600); R.offenAfter=await p.evaluate(()=>Wunsch.offen());
 // 5) Paket fertig (10. Wort) → grosser Wunsch, UFO geht
 await p.evaluate(()=>{ localStorage.setItem('luno.'+''+'wunsch.woerter','9'); }); await p.evaluate(()=>{ const S=window.__rg; S.wishEarn(); }); await p.waitForSelector('.ws-mic'); R.big=await ov(); await sayWish('UFO'); R.bigConfirm=await ov(); await p.click('.ws-btn.ja'); await p.waitForTimeout(800); R.ufoOwned=await p.evaluate(()=>window.__rg.owned.includes('ufo'));
 // 6) ohne Mikrofon → 3 Karten
 await p.evaluate(()=>{ window.__rg.noMic=true; Wunsch.earn('klein'); }); await p.waitForSelector('.ws-card',{timeout:5000}); R.noMicCards=await p.$$eval('.ws-ov .ws-card',x=>x.map(e=>e.innerText.replace(/\s+/g,' '))); await p.screenshot({path:'/tmp/fg/wunsch-karten.png'}); await p.click('.ws-card[data-i="0"]'); await p.waitForTimeout(500);
 // 7) Eltern schalten aus
 await p.evaluate(()=>localStorage.setItem('luno.wunsch.aus','1')); R.offWhenDisabled=await p.evaluate(()=>Wunsch.earn('klein').then(v=>v===false&&!document.querySelector('.ws-ov')));
 R.missingVoice=await p.evaluate(()=>(window.MYNA_TTS_MISSING||[]).map(m=>m.text).slice(0,12));
 H.log(R); };
