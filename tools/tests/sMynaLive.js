// Nachtrag 22.12.2026: Myna spricht frei (Gemini Live, simuliert) – Eltern-Schalter, «Myna» rufen, «Was willst du?», Antworten mit Ton,
// Wortfilter VOR der Wiedergabe, Orte/Spiele per Werkzeug, Sprache wählen (nur mit Schalter), offline/aus → feste Sätze, Infinite World hinter Elternsperre.
// Start: node run.js sMynaLive.js   (Vermittler und Google werden im Test nachgebildet – kein echter Schlüssel, kein echtes Netz)
module.exports=async H=>{ const p=H.p1, R={}, w=ms=>p.waitForTimeout(ms); let tickets=[];
 await H.ctx.route('https://myna.test.workers.dev/**',async r=>{ const b=JSON.parse(r.request().postData()||'{}'); tickets.push(b); r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ticket:'auth_tokens/TEST',modell:'gemini-3.8-live',stufe:'gratis',sprache:b.sprache,lern:b.lern})}); });
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 const install=()=>{ setInterval(()=>document.querySelectorAll('.mf-ov').forEach(e=>e.remove()),300);
  // nachgebildeter Google-Live-Server
  window.__wsLog=[]; window.__wsAll=[];
  window.__MynaWS=class{ constructor(u){ this.url=u; this.readyState=0; window.__ws=this; window.__wsAll.push(this); this.sent=[]; setTimeout(()=>{ this.readyState=1; this.onopen&&this.onopen(); },50); }
    send(d){ const m=JSON.parse(d); this.sent.push(m); window.__wsLog.push(Object.keys(m)[0]);
      if(m.setup) setTimeout(()=>this.recv({setupComplete:{}}),30);
      if(m.clientContent) this.antwort('Was willst du?'); }
    recv(o){ this.onmessage&&this.onmessage({data:JSON.stringify(o)}); }
    antwort(text,tool){ const pcm=new Int16Array(4800); for(let i=0;i<pcm.length;i++) pcm[i]=Math.sin(i/6)*4000; let s=''; const a=new Uint8Array(pcm.buffer); for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]);
      setTimeout(()=>{ this.recv({serverContent:{outputTranscription:{text}}}); this.recv({serverContent:{modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm;rate=24000',data:btoa(s)}}]}}}); if(tool) this.recv({toolCall:{functionCalls:[tool]}}); this.recv({serverContent:{turnComplete:true}}); },60); }
    kind(text){ this.recv({serverContent:{inputTranscription:{text}}}); }
    close(){ this.readyState=3; this.onclose&&this.onclose(); } };
  window.__mynaKi={vermittler:'https://myna.test.workers.dev',verzoegerungMs:400,stilleSekunden:60}; };
 await p.evaluate(install);
 const knopf=()=>p.evaluate(()=>document.querySelector('#rg-myna').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
 const S=()=>p.evaluate(()=>({aktiv:MynaLive.aktiv(),chatOn:!!window.__rg.chatOn,last:window.__rg.lastChat,live:window.__rg.lastLive,banner:(document.querySelector('.rg-banner,#rg-banner')||{}).innerText||''}));
 // 1) Schalter AUS → feste Sätze, kein Ticket
 await p.evaluate(()=>{ localStorage.setItem('luno.ki.an','0'); window.__mynaSay='Wie viele Taler habe ich'; }); await knopf(); await w(1500);
 R.ausFesteSaetze=await S(); R.ausTickets=tickets.length;
 // 2) Schalter AN, offline → feste Sätze
 await p.evaluate(()=>{ localStorage.setItem('luno.ki.an','1'); window.__mynaSay=null; }); await H.ctx.setOffline(true); await p.evaluate(()=>{ window.__mynaSay='Witz'; }); await knopf(); await w(1500);
 R.offline=await S(); R.offlineTickets=tickets.length; await H.ctx.setOffline(false); await p.evaluate(()=>{ window.__mynaSay=null; }); await w(300);
 // 3) Myna-Knopf → freies Gespräch: Ticket, Setup, «Was willst du?» mit Ton, Mikrofon sendet 16 kHz
 await knopf(); await p.waitForFunction(()=>MynaLive.aktiv()&&window.__ws,null,{timeout:8000}).catch(()=>{}); await w(1500);
 R.live=await S(); R.ticket=tickets[0]; R.url=await p.evaluate(()=>window.__ws.url.replace(/access_token=.*/,'access_token=…'));
 R.gesendet=await p.evaluate(()=>{ const c={}; window.__wsLog.forEach(k=>c[k]=(c[k]||0)+1); return c; });
 R.audioFormat=await p.evaluate(()=>{ const m=window.__ws.sent.find(x=>x.realtimeInput); return m?m.realtimeInput.audio.mimeType:null; });
 R.begruessung=await p.evaluate(()=>{ const m=window.__ws.sent.find(x=>x.clientContent); return m?m.clientContent.turns[0].parts[0].text:null; });
 // 4) Kindgerechte Antwort kommt durch; Werkzeug geheZu → Autohaus
 await p.evaluate(()=>{ window.__ws.kind('Warum ist der Himmel blau?'); window.__ws.antwort('Weil die Luft das blaue Licht von der Sonne am meisten verteilt. Schön, oder?'); }); await w(1200);
 R.antwort=await S();
 await p.evaluate(()=>{ window.__ws.kind('Ich will ins Autohaus'); window.__ws.antwort('Los, ich bring dich hin!',{id:'1',name:'geheZu',args:{ort:'carshop'}}); }); await w(2500);
 R.ort={last:(await S()).last,pos:await p.evaluate(()=>({x:+window.__rg.player.position.x.toFixed(1),z:+window.__rg.player.position.z.toFixed(1)})),antwortAnGoogle:await p.evaluate(()=>!!window.__ws.sent.find(x=>x.toolResponse))};
 // 5) Filter: verbotenes Wort in der Mitschrift → Ton gestoppt BEVOR er spielt, sicherer Satz, Gespräch zu
 const nf=await p.evaluate(()=>window.__wsAll.length); await p.evaluate(()=>{ window.__ws.antwort('Das ist eine Pistole mit Blut'); }); await p.waitForFunction(()=>!MynaLive.aktiv(),null,{timeout:8000}).catch(()=>{});
 R.filterVorTon=await p.evaluate(()=>window.__rg.lastLive==='filter');
 R.filter=await p.evaluate(()=>({aktiv:MynaLive.aktiv(),grund:window.__rg.lastLive,gefiltert:localStorage.getItem('luno.ki.gefiltert')}));
 R.filterBanner=(await S()).banner;
 // 6) Sprache wählen ohne Eltern-Schalter → abgelehnt; mit Schalter → Japanisch, neues Ticket mit lern=ja
 await w(800); await knopf(); await p.waitForFunction(n=>MynaLive.aktiv()&&window.__wsAll.length>n&&window.__ws.sent.some(x=>x.clientContent),nf,{timeout:15000}).catch(()=>{}); await w(600);
 const n0=await p.evaluate(()=>window.__wsAll.length);
 await p.evaluate(()=>{ window.__ws.antwort('Gerne!',{id:'2',name:'lernSpracheWaehlen',args:{sprache:'ja'}}); }); await w(1200);
 R.spracheOhneSchalter=await p.evaluate(()=>{ const m=window.__ws.sent.filter(x=>x.toolResponse).pop(); return m&&m.toolResponse.functionResponses[0].response; });
 await p.evaluate(()=>{ localStorage.setItem('luno.ki.sprachen','1'); window.__ws.kind('Ich will Japanisch lernen'); window.__ws.antwort('Super! Hallo heisst Konnichiwa.'); }); await p.waitForFunction(n=>window.__wsAll.length>n&&MynaLive.aktiv()&&window.__ws.sent.some(x=>x.clientContent),n0,{timeout:15000}).catch(()=>{}); await w(500);
 R.spracheMitSchalter={lern:await p.evaluate(()=>localStorage.getItem('luno.ki.lern')),neueSitzung:(await p.evaluate(()=>window.__wsAll.length))>n0,ticketLern:tickets[tickets.length-1].lern,frei:tickets[tickets.length-1].frei};
 // 7) Spiel starten per Werkzeug → Länder-Spiel
 await p.evaluate(()=>{ window.__ws.antwort('Wir spielen Länder!',{id:'3',name:'spielStarten',args:{spiel:'laender'}}); }); await p.waitForSelector('.ld-lv,.ld-ov',{timeout:15000}).catch(()=>{});
 R.spiel={laender:!!(await p.$('.ld-lv,.ld-ov,#laender')),aktiv:await p.evaluate(()=>MynaLive.aktiv())};
 // 8) Infinite World in der Spielliste, hinter der Elternsperre
 await p.goto('http://127.0.0.1:8805/'); await w(1500); await p.evaluate(()=>{ window.__mynaKi={vermittler:'https://myna.test.workers.dev',verzoegerungMs:400,stilleSekunden:60}; }); await p.click('#btn-games'); R.iwKnopf=await p.$eval('.game[data-game="infiniteworld"]',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 await p.evaluate(()=>{ window.__iwKeinOeffnen=true; }); await p.click('.game[data-game="infiniteworld"]'); await w(800); R.iwUrl=await p.evaluate(()=>window.__iwOpened);
 // 9) Eltern-Schalter im Elternbereich
 R.elternSchalter=await p.evaluate(()=>['#p-ki','#p-kisprachen','#p-kiname'].map(s=>!!document.querySelector(s)));
 // 10) «Myna» rufen (Schalter an) → Gespräch startet von selbst
 await p.evaluate(()=>{ localStorage.setItem('luno.ki.name','1'); localStorage.setItem('luno.ki.sprachen','0'); localStorage.removeItem('luno.ki.lern'); }); await p.click('#btn-games'); await p.click('.game[data-game="ryan"]');
 await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:20000});
 await p.evaluate(install);
 R.wakeVorher=await p.evaluate(()=>({wake:MynaWake.aktiv(),sr:window.__srN,chat:!!window.__rg.chatOn,paused:!!window.__rg.paused,talk:!!window.__rg.talk,dlg:!!document.querySelector('dialog[open]'),shop:!!document.querySelector('.rg-shop')}));
 await p.evaluate(()=>{ window.__srHint='myna'; window.__mode='right'; }); await p.waitForFunction(()=>MynaLive.aktiv()&&window.__ws&&window.__ws.sent.some(x=>x.clientContent),null,{timeout:20000}).catch(()=>{}); await w(500);
 R.wake=await p.evaluate(()=>({aktiv:MynaLive.aktiv(),ws:!!window.__ws,gruss:(window.__ws&&window.__ws.sent.find(x=>x.clientContent))?1:0,sr:window.__srN}));
 await p.evaluate(()=>{ window.__srHint=null; MynaLive.stop(); });
 R.tickets=tickets.length; H.log(R); };
