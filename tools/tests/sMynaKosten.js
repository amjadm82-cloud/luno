// Nachtrag 3 (22.12.2026): Myna Live günstig – Ton nur, wenn das Kind spricht (VAD), Stille wird nicht gesendet, kurze Frage = wenige Sekunden,
// Verbrauch (nur Minuten/Tokens) an den Vermittler, Tageslimit 30 Min. pro Kind (nur echte Verbindungszeit), Eltern-Schalter, Limit-Satz, feste Sätze danach.
// Start: node run.js sMynaKosten.js
module.exports=async H=>{ const p=H.p1, R={}, w=ms=>p.waitForTimeout(ms); const tickets=[], meldungen=[]; let limit429=false;
 await H.ctx.route('https://myna.test.workers.dev/**',async r=>{ const u=r.request().url(), b=JSON.parse(r.request().postData()||'{}'), h={'access-control-allow-origin':'*'};
   if(u.endsWith('/verbrauch')){ meldungen.push(b); return r.fulfill({status:200,contentType:'application/json',headers:h,body:'{"ok":true}'}); }
   tickets.push(b); if(limit429) return r.fulfill({status:429,contentType:'application/json',headers:h,body:JSON.stringify({fehler:'limit',minuten:30})});
   r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify({ticket:'auth_tokens/T',modell:'gemini-3.8-live',stufe:'gratis'})}); });
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300);
  localStorage.setItem('luno.ki.an','1'); localStorage.removeItem('luno.ki.limit');
  window.__spricht=false; window.__mynaMikro=n=>{ const a=new Float32Array(n); if(window.__spricht) for(let i=0;i<n;i++) a[i]=Math.sin(i/9)*.2; else for(let i=0;i<n;i++) a[i]=(Math.random()-.5)*.002; return a; };
  window.__MynaWS=class{ constructor(u){ this.readyState=0; window.__ws=this; this.sent=[]; setTimeout(()=>{ this.readyState=1; this.onopen&&this.onopen(); },50); }
    send(d){ const m=JSON.parse(d); this.sent.push(m); if(m.setup) setTimeout(()=>this.recv({setupComplete:{}}),30); if(m.clientContent) this.antwort('Was willst du?',[{modality:'TEXT',tokenCount:400}],[{modality:'AUDIO',tokenCount:30}]); }
    recv(o){ this.onmessage&&this.onmessage({data:JSON.stringify(o)}); }
    antwort(text,pd,rd){ const pcm=new Int16Array(24000); const a=new Uint8Array(pcm.buffer); let s=''; for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]);
      setTimeout(()=>{ this.recv({serverContent:{outputTranscription:{text}}}); this.recv({serverContent:{modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm;rate=24000',data:btoa(s)}}]}}}); this.recv({serverContent:{turnComplete:true}});
        this.recv({usageMetadata:{promptTokenCount:pd.reduce((x,y)=>x+y.tokenCount,0),responseTokenCount:rd.reduce((x,y)=>x+y.tokenCount,0),promptTokensDetails:pd,responseTokensDetails:rd}}); },60); }
    close(){ this.readyState=3; this.onclose&&this.onclose(); } };
  window.__mynaKi={vermittler:'https://myna.test.workers.dev',verzoegerungMs:300,stilleSekunden:60}; });
 const knopf=()=>p.evaluate(()=>document.querySelector('#rg-myna').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 const startLive=async()=>{ await knopf(); await p.waitForFunction(()=>MynaLive.aktiv()&&window.__ws&&window.__ws.sent.some(x=>x.clientContent),null,{timeout:15000}); await w(1500); };
 const zaehle=()=>p.evaluate(()=>({audio:window.__ws.sent.filter(x=>x.realtimeInput&&x.realtimeInput.audio).length,ende:window.__ws.sent.filter(x=>x.realtimeInput&&x.realtimeInput.audioStreamEnd).length}));
 // 1) Stille: 4 s nichts sagen → kein Ton gesendet
 await startLive(); const a0=await zaehle(); await w(4000); const a1=await zaehle(); R.stille={tonPakete4s:a1.audio-a0.audio};
 // 2) Kurze Frage (1 s sprechen) → nur ca. 1–2 s Ton + Ende-Signal
 await p.evaluate(()=>{ window.__spricht=true; }); await w(1000); await p.evaluate(()=>{ window.__spricht=false; }); await w(2500);
 const a2=await zaehle(); R.kurzeFrage={pakete:a2.audio-a1.audio,endeSignal:a2.ende-a1.ende,tonSekunden:+(await p.evaluate(()=>MynaLive._s().einSek)).toFixed(2)};
 await p.evaluate(()=>window.__ws.antwort('Ein Löwe brüllt sehr laut. Kannst du das auch?',[{modality:'AUDIO',tokenCount:50},{modality:'TEXT',tokenCount:420}],[{modality:'AUDIO',tokenCount:120}])); await w(1500);
 await p.evaluate(()=>MynaLive.stop()); await w(800);
 R.meldung=meldungen[meldungen.length-1]; R.lokalHeuteSek=await p.evaluate(()=>+MynaLive.zeitHeute().toFixed(1)); R.letzte=await p.evaluate(()=>window.__mynaLetzte);
 R.ticketMitKind=tickets[0]&&{kind:/^[a-z0-9]{16}$/.test(tickets[0].kind),limitMin:tickets[0].limitMin};
 console.log("ZW",JSON.stringify(R));
 // 3) Tageslimit: 29,9 Min. schon geredet → Gespräch endet nach ca. 6 s mit dem Limit-Satz
 await p.evaluate(()=>MynaLive._setzeZeit(1794));
 R.restVorher=await p.evaluate(()=>MynaLive.restSek()); const t0=Date.now(); await startLive(); await p.waitForFunction(()=>!MynaLive.aktiv(),null,{timeout:20000});
 R.limit={sekBisEnde:Math.round((Date.now()-t0)/1000),grund:await p.evaluate(()=>window.__rg.lastLive),banner:await p.evaluate(()=>(document.querySelector('.rg-banner,#rg-banner')||{}).innerText||''),erreicht:await p.evaluate(()=>MynaLive.limitErreicht()),heuteMin:await p.evaluate(()=>+(MynaLive.zeitHeute()/60).toFixed(2))};
 // 4) Nochmals Myna drücken → Limit-Satz, KEIN neues Ticket, feste Sätze laufen weiter
 const nT=tickets.length; await w(1500); await p.evaluate(()=>{ window.__mynaSay='Wie viele Taler habe ich'; }); await knopf(); await w(5000);
 R.nachLimit={neueTickets:tickets.length-nT,grund:await p.evaluate(()=>window.__rg.lastLive),fest:await p.evaluate(()=>window.__rg.lastChat)};
 await p.evaluate(()=>{ window.__mynaSay=null; });
 // 5) Eltern-Schalter: 45 Min. → wieder möglich; 0 Min. → sofort Limit
 R.schalter45=await p.evaluate(()=>{ localStorage.setItem('luno.ki.limit','45'); return {moeglich:MynaLive.possible(),restMin:Math.round(MynaLive.restSek()/60)}; });
 R.schalter0=await p.evaluate(()=>{ localStorage.setItem('luno.ki.limit','0'); return {moeglich:MynaLive.possible(),erreicht:MynaLive.limitErreicht()}; });
 // 6) Vermittler meldet Limit (429, z. B. anderes Gerät) → Limit-Satz statt Gespräch
 await p.evaluate(()=>{ localStorage.setItem('luno.ki.limit','30'); MynaLive._setzeZeit(0); window.__rg.lastLive=null; }); limit429=true;
 await w(3000); await knopf(); await w(3500); R.vermittlerLimit={grund:await p.evaluate(()=>window.__rg.lastLive),aktiv:await p.evaluate(()=>MynaLive.aktiv())};
 R.elternSchalter=await p.evaluate(()=>!!document.querySelector('#p-kilimit'));
 H.log(R); };
