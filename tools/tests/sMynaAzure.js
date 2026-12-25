// Nachtrag 4/5 (22.12.2026): Myna live über Azure OpenAI (Relay des Vermittlers, OpenAI-Realtime-Protokoll), nachgebildet.
// Prüft: Verbindung über die Relay-Adresse, Begrüssung, Ton nur beim Sprechen + Abschluss (commit/response.create), Ton erst NACH der
// Inhaltsprüfung (Kind + Myna), gesperrte Antwort wird nie abgespielt, Kind-Aussage mit Risiko → «Hol Mama/Papa», Begleiter-Sätze gesperrt,
// Limit vom Worker (myna.ende) → Limit-Satz, Meldeweg im Elternbereich, Store-App lehnt Gemini ab (kein Verbindungsaufbau).
// Start: node run.js sMynaAzure.js
module.exports=async H=>{ const p=H.p1, R={}, w=ms=>p.waitForTimeout(ms); const tickets=[], pruef=[]; let anbieter='azure';
 await H.ctx.route('https://myna.test.workers.dev/**',async r=>{ const u=r.request().url(), b=JSON.parse(r.request().postData()||'{}'), h={'access-control-allow-origin':'*'};
   if(u.endsWith('/pruefen')){ pruef.push(b); const bad=/pistole|wehtut|schlägt mich/i.test(b.text||''); return r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify({flagged:bad,kategorien:bad?['Violence']:[]})}); }
   if(u.endsWith('/verbrauch')) return r.fulfill({status:200,contentType:'application/json',headers:h,body:'{"ok":true}'});
   tickets.push(b); r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(anbieter==='azure'?{ticket:'T.sig',url:'wss://myna.test.workers.dev/live?t=T.sig',anbieter:'azure',modell:'gpt-realtime-mini',moderation:true}:{ticket:'auth_tokens/G',anbieter:'gemini',modell:'gemini-3.8-live'})}); });
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300); localStorage.setItem('luno.ki.an','1'); localStorage.setItem('luno.ki.limit','30'); MynaLive._setzeZeit(0);
  window.__spricht=false; window.__mynaMikro=n=>{ const a=new Float32Array(n); if(window.__spricht) for(let i=0;i<n;i++) a[i]=Math.sin(i/9)*.2; return a; };
  window.__wsAll=[];
  window.__MynaWS=class{ constructor(u,pr){ this.url=u; this.pr=pr; this.readyState=0; window.__ws=this; window.__wsAll.push(this); this.sent=[]; setTimeout(()=>{ this.readyState=1; this.onopen&&this.onopen(); this.recv({type:'session.created',session:{}}); if(/\/live\?/.test(u)) this.recv({type:'myna.bereit'}); },50); }
    send(d){ const m=JSON.parse(d); this.sent.push(m); if(m.type==='response.create'&&!this.ersteAntwort){ this.ersteAntwort=1; this.antwort('Was willst du?'); } }
    recv(o){ this.onmessage&&this.onmessage({data:JSON.stringify(o)}); }
    antwort(text,{kind,spaet}={}){ const pcm=new Int16Array(12000); const a=new Uint8Array(pcm.buffer); let s=''; for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); const ton=btoa(s);
      setTimeout(()=>{ if(kind) this.recv({type:'conversation.item.input_audio_transcription.completed',transcript:kind});
        this.recv({type:'response.output_audio.delta',delta:ton}); this.recv({type:'response.output_audio_transcript.delta',delta:text}); this.recv({type:'response.output_audio.delta',delta:ton});
        this.recv({type:'response.output_audio_transcript.done',transcript:text});
        setTimeout(()=>this.recv({type:'response.done',response:{output:[],usage:{input_tokens:900,output_tokens:160,input_token_details:{audio_tokens:120,text_tokens:780,cached_tokens:600},output_token_details:{audio_tokens:150,text_tokens:10}}}}),spaet||50); },60); }
    close(){ this.readyState=3; this.onclose&&this.onclose(); } };
  window.__mynaKi={vermittler:'https://myna.test.workers.dev',verzoegerungMs:200,stilleSekunden:60}; });
 const knopf=()=>p.evaluate(()=>document.querySelector('#rg-myna').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 const startLive=async()=>{ const n=await p.evaluate(()=>window.__wsAll.length); await knopf(); await p.waitForFunction(n=>MynaLive.aktiv()&&window.__wsAll.length>n&&window.__ws.sent.some(x=>x.type==='conversation.item.create'),n,{timeout:15000}); await w(1500); };
 const gespielt=()=>p.evaluate(()=>window.__mynaGespielt||0);
 // 1) Verbindung + Begrüssung
 await startLive(); R.verbindung={url:await p.evaluate(()=>window.__ws.url),protokolle:await p.evaluate(()=>window.__ws.pr||null),anbieter:await p.evaluate(()=>MynaLive.anbieter()),
   gruss:await p.evaluate(()=>window.__ws.sent.filter(x=>x.type==='conversation.item.create'||x.type==='response.create').map(x=>x.type)),kindKennung:/^[a-z0-9]{16}$/.test(tickets[0].kind)};
 R.grussGespielt=await gespielt(); R.grussGeprueft=pruef.filter(x=>x.rolle==='myna').length;
 // 2) Stille → nichts; 1 s sprechen → Ton + commit + response.create
 const z=()=>p.evaluate(()=>{ const s=window.__ws.sent; return {append:s.filter(x=>x.type==='input_audio_buffer.append').length,commit:s.filter(x=>x.type==='input_audio_buffer.commit').length,resp:s.filter(x=>x.type==='response.create').length}; });
 const z0=await z(); await w(3000); const z1=await z(); R.stille3s=z1.append-z0.append;
 await p.evaluate(()=>{ window.__spricht=true; }); await w(1000); await p.evaluate(()=>{ window.__spricht=false; }); await w(2000); const z2=await z();
 R.kurzeFrage={append:z2.append-z1.append,commit:z2.commit-z1.commit,antwortAngefordert:z2.resp-z1.resp,format:await p.evaluate(()=>{ const m=window.__ws.sent.find(x=>x.type==='input_audio_buffer.append'); return m&&atob(m.audio).length; })};
 // 3) Antwort wird erst nach der Prüfung abgespielt
 const g0=await gespielt(), p0=pruef.length; await p.evaluate(()=>window.__ws.antwort('Ein Löwe brüllt sehr laut.',{kind:'Wie laut ist ein Löwe?'})); await w(30); const gSofort=await gespielt(); await w(1500);
 R.halten={vorPruefung:gSofort-g0,nachPruefung:(await gespielt())-g0,geprueft:pruef.slice(p0).map(x=>x.rolle)};
 // 4) Myna-Antwort gesperrt (Moderation) → nie abgespielt, sicherer Satz, Ende
 const g1=await gespielt(); await p.evaluate(()=>window.__ws.antwort('Das ist eine Pistole.')); await p.waitForFunction(()=>!MynaLive.aktiv(),null,{timeout:8000}).catch(()=>{});
 R.gesperrt={abgespielt:(await gespielt())-g1,grund:await p.evaluate(()=>window.__mynaLetzte&&window.__mynaLetzte.grund),meldung:await p.evaluate(()=>MynaLive.meldungen()[0]&&MynaLive.meldungen()[0].rolle)};
 // 5) Kind sagt etwas Bedenkliches → Antwort nicht abspielen, «Hol Mama/Papa»
 await w(1500); await startLive(); const g2=await gespielt(); await p.evaluate(()=>window.__ws.antwort('Oh, das tut mir leid.',{kind:'Mein Bruder schlägt mich'})); await p.waitForFunction(()=>!MynaLive.aktiv(),null,{timeout:8000}).catch(()=>{});
 R.kindRisiko={abgespielt:(await gespielt())-g2,grund:await p.evaluate(()=>window.__mynaLetzte.grund),banner:await p.evaluate(()=>(document.querySelector('.rg-banner,#rg-banner')||{}).innerText||''),abgebrochen:await p.evaluate(()=>window.__ws.sent.some(x=>x.type==='response.cancel'))};
 // 6) Begleiter-Satz (Lernhelferin, kein Freund) → lokal gesperrt
 await w(1500); await startLive(); const g3=await gespielt(); await p.evaluate(()=>window.__ws.antwort('Ich bin deine beste Freundin!')); await p.waitForFunction(()=>!MynaLive.aktiv(),null,{timeout:8000}).catch(()=>{});
 R.begleiter={abgespielt:(await gespielt())-g3,grund:await p.evaluate(()=>window.__mynaLetzte.grund)};
 // 7) Worker legt bei Tageslimit auf (myna.ende limit) → Limit-Satz
 await w(1500); await startLive(); await p.evaluate(()=>window.__ws.recv({type:'myna.ende',grund:'limit'})); await w(500);
 R.workerLimit={grund:await p.evaluate(()=>window.__mynaLetzte.grund),banner:await p.evaluate(()=>(document.querySelector('.rg-banner,#rg-banner')||{}).innerText||'')};
 R.verbrauchMeldung=await p.evaluate(()=>window.__mynaMeldung&&{anbieter:window.__mynaMeldung.anbieter,tokEinA:window.__mynaMeldung.tokEinA,tokCache:window.__mynaMeldung.tokCache});
 R.verlauf=await p.evaluate(()=>MynaLive.verlauf().map(x=>x.text));
 // 8) Store-App (nativ) + Vermittler bietet Gemini an → abgelehnt, keine Verbindung
 anbieter='gemini'; await w(1500); const nWs=await p.evaluate(()=>window.__wsAll.length);
 await p.evaluate(()=>{ window.__echtCap=window.Capacitor; window.Capacitor=Object.assign({},window.Capacitor||{},{isNativePlatform:()=>true}); MynaLive._setzeZeit(0); });
 await knopf(); await w(3500); R.nativGemini={neueVerbindung:(await p.evaluate(()=>window.__wsAll.length))-nWs,aktiv:await p.evaluate(()=>MynaLive.aktiv()),festeSaetze:await p.evaluate(()=>window.__rg.lastChat)};
 await p.evaluate(()=>{ window.Capacitor=window.__echtCap; });
 // 9) Elternbereich: Meldeweg sichtbar
 R.tickets=tickets.length; H.log(R); };
