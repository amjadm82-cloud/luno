// 1.0.5 – Mikrofon: «Der Sprechen-/Myna-Knopf geht nach etwa 1 Sekunde wieder aus» (Adam).
// Bildet die Fälle nach, in denen das Zuhören sofort wieder abbrach, und prüft, dass es jetzt klappt oder freundlich gemeldet wird:
//  A  Browser (Spracherkennung wie in Chrome: nur EINE Sitzung – eine neue bricht die laufende ab)
//  B  App (Geräte-Spracherkennung wie das Capacitor-Plugin: «already running» nach Stopp, «nicht auf dem Gerät», früher Abriss …)
//  C  Freies Gespräch (Mikrofon gesperrt/belegt, Verbindung/Ticket klappt nicht, nochmal tippen = beenden)
// Start: node sMikro.js            (BASIS=http://127.0.0.1:8811 node sMikro.js  → gleicher Test gegen einen anderen Stand, z. B. 1.0.4)
// Echte Geräte kann dieser Test nicht ersetzen (Ton-Sitzung von iPad/iPhone, echte Erlaubnis-Dialoge) – siehe README.
const { chromium } = require('playwright'); const fs=require('fs');
const BASIS=process.env.BASIS||'http://127.0.0.1:8805', NUR=(process.env.NUR||'ABC').toUpperCase();
const R=[], ok=(name,gut,info)=>{ R.push({name,gut:!!gut,info}); console.log((gut?'  ✅ ':'  ❌ ')+name+(info!==undefined?'  '+(typeof info==='string'?info:JSON.stringify(info)):'')); };
const wav=fs.readFileSync(__dirname+'/tone.wav').toString('base64');
const LETTER={A:"a",B:"beh",C:"zeh",D:"de",E:"e",F:"eff",G:"geh",H:"ha",I:"i",J:"jot",K:"ka",L:"el",M:"em",N:"en",O:"o",P:"pe",Q:"ku",R:"er",S:"es",T:"te",U:"u",V:"vau",W:"we",X:"ix",Y:"ypsilon",Z:"zett"};

/* ---------- Nachbildungen (laufen in der Seite, vor allen Skripten der App) ---------- */
function browserSR(LETTER){ // wie Chrome: nur EINE Sitzung gleichzeitig – startet eine neue, wird die laufende abgebrochen
  const E=window.__sr={aktiv:null,n:0,plan:[],standard:null,log:[]};
  const richtig=()=>{ const t=window.__rg&&window.__rg.talk; return t?(t.letter?LETTER[t.text.toUpperCase()]:"das ist "+t.text.toLowerCase()):"blabla"; };
  class FakeSR{ constructor(){ this.continuous=false; this.interimResults=false; this.lang=""; this.maxAlternatives=1; }
    start(){ E.n++; const ich=this, art=this.continuous?"ruf":"vorn"; this._an=true; E.log.push(art+":start"); if(E.aktiv&&E.aktiv!==this) E.aktiv._kill("aborted"); E.aktiv=this;
      const plan=this._plan=this.continuous?{typ:"ruf"}:(E.plan.shift()||E.standard||{typ:"text",ms:900,text:"Witz"});
      const erg=txt=>{ const r=[[{transcript:txt}]]; r[0].isFinal=true; ich.onresult&&ich.onresult({results:r,resultIndex:0}); };
      this._t=setTimeout(()=>{ if(!ich._an) return; ich.onstart&&ich.onstart({});
        if(plan.typ==="fehler") ich._t=setTimeout(()=>ich._kill(plan.fehler),plan.ms||40);
        else if(plan.typ==="text"||plan.typ==="richtig") ich._t=setTimeout(()=>{ if(!ich._an) return; erg(plan.typ==="richtig"?richtig():plan.text); ich._kill(null); },plan.ms||900);
        else if(plan.typ==="stumm") ich._t=setTimeout(()=>ich._kill("no-speech"),plan.ms||6000); },plan.startMs||80); }
    _kill(err){ if(!this._an) return; this._an=false; clearTimeout(this._t); if(E.aktiv===this) E.aktiv=null; E.log.push((this.continuous?"ruf":"vorn")+":ende:"+(err||"ok")); setTimeout(()=>{ if(err) this.onerror&&this.onerror({error:err}); this.onend&&this.onend({}); },10); }
    stop(){ this._kill(null); } abort(){ this._kill("aborted"); } }
  window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR; }

function appPlugin(){ // wie @capgo/capacitor-speech-recognition 8.6 (iOS/Android): eine Sitzung, Ereignisse, Stopp braucht Zeit
  const NP=window.__np={zustand:"idle",sid:0,hoerer:{},anrufe:[],abgelehnt:[],stopps:0,force:0,plan:[],standard:null,erlaubnis:"granted",geraetOk:true,stopMs:900,ohneEreignisse:false,dienstAus:false,akt:null,letzte:null};
  const emit=(n,d)=>{ if(NP.ohneEreignisse) return; (NP.hoerer[n]||[]).forEach(f=>setTimeout(()=>f(d),0)); };
  const fertig=(A,reason,code,msg)=>{ if(NP.akt!==A) return; NP.akt=null; NP.letzte=A; NP.zustand="idle"; A.timer.forEach(clearTimeout);
    if(!A.o.partialResults){ if(code) A.rej(new Error(msg||code)); else if(reason==="results") A.res({matches:A.text?[A.text]:[]}); }
    emit("readyForNextSession",{sessionId:A.sid}); emit("listeningState",{state:"stopped",sessionId:A.sid,reason,errorCode:code||undefined,status:"stopped"}); };
  const richtig=()=>{ const t=window.__rg&&window.__rg.talk; return t?(t.letter?t.text.toLowerCase():"das ist "+t.text.toLowerCase()):"blabla"; };
  const Plugin={ addListener(n,f){ (NP.hoerer[n]=NP.hoerer[n]||[]).push(f); return Promise.resolve({remove(){}}); },
    checkPermissions(){ return Promise.resolve({speechRecognition:NP.erlaubnis}); }, requestPermissions(){ return Promise.resolve({speechRecognition:NP.erlaubnis==="prompt"?"granted":NP.erlaubnis}); },
    start(o){ NP.anrufe.push({t:Date.now(),teil:!!o.partialResults,geraet:!!o.useOnDeviceRecognition,alt:!!o.preferLegacyRecognizer,zustand:NP.zustand}); return new Promise((res,rej)=>{ const nein=(m,k)=>{ NP.abgelehnt.push(k); setTimeout(()=>rej(new Error(m)),15); };
        if(NP.zustand!=="idle") return nein("Speech recognition is already running.","belegt");
        if(NP.dienstAus) return nein("Speech recognizer is currently unavailable.","dienst");
        if(o.useOnDeviceRecognition&&!NP.geraetOk) return nein("On-device speech recognition is not available on this device.","geraet");
        const plan=NP.plan.shift()||NP.standard||{typ:"teile",teile:[[300,"erzähl"],[600,"erzähl mir einen"],[900,"erzähl mir einen witz"]]};
        if(plan.typ==="belegt") return nein("Speech recognition is already running.","belegt(plan)");
        const sid=++NP.sid; NP.zustand="aktiv"; const A=NP.akt={sid,plan,o,res,rej,timer:[],text:""};
        emit("listeningState",{state:"startingListening",sessionId:sid,reason:"userStart"});
        setTimeout(()=>{ if(NP.akt!==A) return; emit("listeningState",{state:"started",sessionId:sid,reason:"userStart",status:"started"}); if(o.partialResults) res();
          if(plan.typ==="teile"||plan.typ==="richtig"){ const teile=plan.typ==="richtig"?[[plan.ms||400,richtig()]]:plan.teile;
            for(const [ms,t] of teile) A.timer.push(setTimeout(()=>{ if(NP.akt!==A||NP.zustand!=="aktiv") return; A.text=t; if(o.partialResults) emit("partialResults",{matches:[t]}); },ms));
            if(plan.endeMs) A.timer.push(setTimeout(()=>{ if(o.partialResults&&A.text) emit("partialResults",{matches:[A.text]}); fertig(A,"results",null); },plan.endeMs)); }
          else if(plan.typ==="abriss") A.timer.push(setTimeout(()=>{ emit("error",{code:plan.code||"KLSRERRORDOMAIN_102",message:plan.msg||"Assets are not installed",sessionId:sid}); fertig(A,"error",plan.code||"KLSRERRORDOMAIN_102",plan.msg||"Assets are not installed"); },plan.ms||250));
          else if(plan.typ==="stumm") A.timer.push(setTimeout(()=>{ emit("error",{code:"KAFASSISTANTERRORDOMAIN_1110",message:"No speech detected",sessionId:sid}); fertig(A,"error","KAFASSISTANTERRORDOMAIN_1110","No speech detected"); },plan.ms||20000));
        },plan.startMs||60); }); },
    stop(){ NP.stopps++; const A=NP.akt; if(!A||NP.zustand!=="aktiv") return Promise.resolve(); NP.zustand="stoppt"; emit("listeningState",{state:"stoppingListening",sessionId:A.sid,reason:"userStop"});
      if(!A.o.partialResults) A.rej(new Error("Recognition stopped before final results were produced."));
      A.timer.forEach(clearTimeout); A.timer=[setTimeout(()=>{ if(A.text&&A.o.partialResults) emit("partialResults",{matches:[A.text]}); fertig(A,"userStop",null); },NP.stopMs)]; return Promise.resolve(); },
    forceStop(){ NP.force++; const A=NP.akt; if(A) fertig(A,"forceStop",null); NP.zustand="idle"; return Promise.resolve(); },
    getLastPartialResult(){ const A=NP.akt||NP.letzte; return Promise.resolve({available:!!(A&&A.text),text:(A&&A.text)||"",matches:A&&A.text?[A.text]:[]}); },
    isListening(){ return Promise.resolve({listening:NP.zustand==="aktiv"}); } };
  window.MYNA_STORE=true; window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"ios",Plugins:{SpeechRecognition:Plugin}}; }

/* ---------- Rahmen ---------- */
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const errs=[];
 const neu=async(init,arg)=>{ const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,permissions:['microphone'],userAgent:'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'});
   await ctx.route('https://texttospeech.googleapis.com/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({audioContent:wav})}));
   await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/three/node_modules/three/build/three.min.js','utf8')}));
   await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/peerjs/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/peer/node_modules/peerjs/dist/peerjs.min.js','utf8')}));
   await ctx.addInitScript(()=>{ window.__plays=0; const pl=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ if(!this.muted) window.__plays++; return pl.apply(this,arguments); };   /* zählt, wie oft Mynas Stimme abgespielt wird */
     localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({name:'Adam',auto:false,age:6})); localStorage.setItem('rg.mic','1'); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; });
   if(init) await ctx.addInitScript(init,arg); return ctx; };
 const welt=async(ctx,vor)=>{ const p=await ctx.newPage(); p.on('pageerror',e=>{ errs.push(e.message); console.log('  SEITENFEHLER',e.message.slice(0,200)); });
   await p.goto(BASIS+'/?lang=de'); if(vor) await p.evaluate(vor); await p.waitForSelector('#btn-games',{timeout:30000}); await p.waitForTimeout(800); await p.evaluate(()=>setInterval(()=>document.querySelectorAll('.mf-ov,.safe-warn').forEach(e=>e.remove()),300));
   await p.click('#btn-games'); await p.click('.game[data-game="ryan"]'); await p.waitForTimeout(700); { const solo=await p.$('.myna-kid[data-c="solo"]'); if(solo) await solo.click(); }   /* App: «Alleine spielen» */
   await p.waitForFunction(()=>window.__rg&&window.__rg.dbg,null,{timeout:60000});
   await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000}); await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg.phase==='day',null,{timeout:30000}); await p.waitForTimeout(600); return p; };
 const tipp=(p,sel)=>p.evaluate(s=>document.querySelector(s).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),sel);
 /* Sprechen-Knopf; beim ersten Mal fragt Myna «Darf ich dich hören?» → Ja */
 const sprechen=async p=>{ await tipp(p,'#rg-mic'); for(let i=0;i<12;i++){ await p.waitForTimeout(150); const ja=await p.$('.rg-micask .yes'); if(ja){ await ja.dispatchEvent('pointerdown'); break; } if(await p.evaluate(()=>!!window.__rg.talk)) break; } };
 const st=p=>p.evaluate(()=>{ const S=window.__rg, c=window.__mynaCtxDa?window.__mynaCtxDa():null; return {an:document.querySelector('#rg-myna').classList.contains('on'),micAn:document.querySelector('#rg-mic').classList.contains('on'),chatOn:!!S.chatOn,talk:!!S.talk,
   hoert:!!(window.Mikro&&Mikro.hoertZu()),ruhig:!!(window.Klang&&Klang.ruhig&&Klang.ruhig()),ton:c?c.state:null,banner:((document.querySelector('#rg-banner')||{}).innerText||'').replace(/\s+/g,' '),last:S.lastChat||null,live:S.lastLive||null,
   hilfe:(document.querySelector('.rg-mhelp h2')||{}).innerText||null,pruef:!!document.querySelector('.pf-ov,.pruef,.rg-pruef,[class*="pruef"]'),liveAktiv:!!(window.MynaLive&&MynaLive.aktiv())}; });
 const frei=async(p,ms=12000)=>{ await p.waitForFunction(()=>!window.__rg.chatOn&&!window.__rg.talk,null,{timeout:ms}).catch(()=>{}); };
 const zurueck=p=>p.evaluate(()=>{ const S=window.__rg; S.lastChat=null; S.lastLive=null; document.querySelectorAll('.rg-mhelp').forEach(e=>e.remove()); const bn=document.querySelector('#rg-banner'); if(bn) bn.innerHTML=''; window.Mikro&&Mikro.vergiss&&Mikro.vergiss(); });
 const protokoll=p=>p.evaluate(()=>window.Mikro?Mikro.log().map(e=>e.q+'·'+e.was+(e.info?'·'+e.info:'')):[]);
 const NEU=await (async()=>{ const c=await neu(); const p=await c.newPage(); await p.goto(BASIS+'/?lang=de'); await p.waitForTimeout(1200); const v=await p.evaluate(()=>!!window.Mikro); await c.close(); return v; })();
 console.log('Stand '+BASIS+' · Mikrofon-Wächter '+(NEU?'vorhanden (1.0.5)':'fehlt (alter Stand)'));

 /* ================= A  Browser ================= */
 if(NUR.includes('A')){ console.log('\nA  Browser-Spracherkennung (wie Chrome)');
  const ctx=await neu(browserSR,LETTER); const p=await welt(ctx,()=>{ localStorage.setItem('luno.ki.an','0'); localStorage.setItem('luno.ki.name','0'); });
  // A1 normal: Knopf leuchtet beim Zuhören, Ton ruht, Antwort kommt
  await p.evaluate(()=>window.__mynaStill&&__mynaStill()); await p.waitForTimeout(300); const plays0=await p.evaluate(()=>window.__plays);
  await p.evaluate(()=>{ __sr.plan=[{typ:'text',ms:2200,text:'Wie viele Taler habe ich'}]; }); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>document.querySelector('#rg-myna').classList.contains('on')&&window.__sr.aktiv,null,{timeout:5000}).catch(()=>{}); await p.waitForTimeout(350); const a1=await st(p); await frei(p); await p.waitForTimeout(500); const a1b=await st(p);
  ok('A1 Myna-Knopf: leuchtet beim Zuhören, Antwort kommt',a1.an&&a1.chatOn&&a1b.last==='frage:taler'&&!a1b.an,{last:a1b.last});
  ok('A1 Myna SPRICHT die Antwort (wird nicht verschluckt)',(await p.evaluate(()=>window.__plays))>plays0,{gesprochen:(await p.evaluate(()=>window.__plays))-plays0});
  if(NEU) ok('A1 Ruhe fürs Mikrofon: Ton-Kanal ruht beim Zuhören und läuft danach weiter',a1.ruhig&&a1.ton==='suspended'&&!a1b.ruhig&&a1b.ton==='running',{beim:a1.ton,danach:a1b.ton});
  // A2 gleich am Anfang abgerissen → stiller zweiter Versuch
  await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'fehler',fehler:'aborted',ms:200},{typ:'text',ms:800,text:'Erzähl mir einen Witz'}]; }); await tipp(p,'#rg-myna'); await p.waitForTimeout(700); const a2=await st(p); await frei(p); const a2b=await st(p);
  ok('A2 Zuhören reisst nach 0,2 s ab → Knopf bleibt an, zweiter Versuch klappt',a2.an&&a2b.last==='frage:witz',{nach07s:a2.an,last:a2b.last,banner:a2b.banner.slice(0,50)});
  // A4 Mikrofon gesperrt → Eltern-Hilfe statt stillem Abbruch
  await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'fehler',fehler:'not-allowed',ms:30}]; }); await tipp(p,'#rg-myna'); await frei(p); await p.waitForTimeout(300); const a4=await st(p);
  ok('A4 Mikrofon gesperrt → Hilfe für Mama und Papa erscheint',!!a4.hilfe,{hilfe:a4.hilfe,banner:a4.banner.slice(0,60)});
  // A5 kein Internet für die Spracherkennung → freundliche Meldung
  await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'fehler',fehler:'network',ms:30}]; }); await tipp(p,'#rg-myna'); await frei(p); await p.waitForTimeout(300); const a5=await st(p);
  ok('A5 Spracherkennung ohne Internet → Meldung statt «nicht gehört»',/gerade nicht hören/.test(a5.banner)&&/Internet/.test(a5.banner),a5.banner.slice(0,90));
  // A6 nochmal antippen = fertig
  await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'stumm',ms:7000}]; }); await tipp(p,'#rg-myna'); await p.waitForTimeout(800); const a6=await st(p); const t6=Date.now(); await tipp(p,'#rg-myna'); await frei(p,4000); const a6b=await st(p), d6=Date.now()-t6;
  ok('A6 Leuchtenden Myna-Knopf nochmal antippen → Zuhören endet sofort, ohne «nicht gehört»',a6.an&&!a6b.an&&!a6b.chatOn&&d6<2500&&!/nicht gehört/.test(a6b.banner),{ms:d6,banner:a6b.banner.slice(0,40)});
  // A7 Sprechen-Knopf: nochmal antippen = jetzt auswerten (statt 6 s warten)
  await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'stumm',ms:9000},{typ:'richtig',ms:500}]; }); await tipp(p,'#rg-mic'); await p.waitForFunction(()=>window.__rg.talk&&document.querySelector('#rg-mic').classList.contains('on'),null,{timeout:15000}).catch(()=>{}); await p.waitForTimeout(500);
  const t7=Date.now(); await tipp(p,'#rg-mic'); await p.waitForFunction(()=>!document.querySelector('#rg-mic').classList.contains('on'),null,{timeout:8000}).catch(()=>{}); const d7=Date.now()-t7; await frei(p,20000); const a7=await st(p);
  ok('A7 Leuchtenden Sprechen-Knopf nochmal antippen → sofort ausgewertet',d7<2500,{ms:d7});
  // A8 Sprechen ganz normal: richtiges Wort → Erfolg
  await zurueck(p); const b0=await p.evaluate(()=>window.__rg.boost||0); await p.evaluate(()=>{ __sr.plan=[{typ:'richtig',ms:700}]; }); await tipp(p,'#rg-mic'); await p.waitForFunction(()=>!!window.__rg.talk,null,{timeout:8000}).catch(()=>{}); await frei(p,25000); const b1=await p.evaluate(()=>window.__rg.boost||0);
  ok('A8 Sprechen-Knopf: richtiges Wort wird erkannt (Turbo)',b1>b0,{boost:[b0,b1]});
  // A9 solange das Kind dran ist, redet Myna nicht dazwischen und es spielt kein Geräusch – danach spricht sie wieder
  if(NEU){ await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'stumm',ms:4000}]; window.__mynaStill&&__mynaStill(); }); await p.waitForTimeout(400); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>window.Mikro&&Mikro.hoertZu(),null,{timeout:5000}).catch(()=>{}); await p.waitForTimeout(300);
    const v=await p.evaluate(()=>{ const n=window.__plays; window.__rg.dbg.sag('Gut probiert! Das üben wir später nochmal.'); return n; }); await p.waitForTimeout(900); const m=await p.evaluate(()=>window.__plays); await frei(p,10000); await p.waitForTimeout(2600);
    const d=await p.evaluate(()=>{ const n=window.__plays; window.__rg.dbg.sag('Gut probiert! Das üben wir später nochmal.'); return n; }); await p.waitForTimeout(900); const e=await p.evaluate(()=>window.__plays);
    ok('A9 Myna redet nicht dazwischen, solange das Mikrofon offen ist – danach spricht sie wieder',m===v&&e>d,{beimZuhoeren:m-v,danach:e-d}); await p.evaluate(()=>window.__mynaStill&&__mynaStill()); }
  // A3 «Myna» rufen hört im Hintergrund mit → Knopf-Zuhören darf nicht nach ~1 s abreissen
  await zurueck(p); await p.evaluate(()=>{ localStorage.setItem('luno.ki.name','1'); }); await p.waitForFunction(()=>window.MynaWake&&MynaWake.aktiv()&&__sr.aktiv&&__sr.aktiv.continuous,null,{timeout:8000}).catch(()=>{});
  const wach=await p.evaluate(()=>!!(MynaWake.aktiv()&&__sr.aktiv&&__sr.aktiv.continuous)); let gut=0, n=8; const verlauf=[];
  for(let i=0;i<n;i++){ await zurueck(p); await p.evaluate(()=>{ __sr.plan=[{typ:'text',ms:1500,text:'Erzähl mir einen Witz'}]; }); await p.waitForTimeout(1300+i*137); await tipp(p,'#rg-myna'); await frei(p,12000); const s=await st(p); verlauf.push(s.last==='frage:witz'?'✓':'✗'); if(s.last==='frage:witz') gut++; await p.evaluate(()=>window.__mynaStill&&__mynaStill()); }
  ok('A3 «Myna» rufen ist an: Myna-Knopf hört trotzdem jedes Mal zu Ende zu ('+n+' Versuche)',wach&&gut===n,{wachAn:wach,geklappt:gut+'/'+n,verlauf:verlauf.join('')});
  await p.evaluate(()=>{ localStorage.setItem('luno.ki.name','0'); });
  if(NEU) console.log('    Protokoll (Auszug): '+(await protokoll(p)).slice(-6).join(' | '));
  await ctx.close(); }

 /* ================= B  App ================= */
 if(NUR.includes('B')){ console.log('\nB  App: Spracherkennung des Geräts (Plugin nachgebildet)');
  const ctx=await neu(appPlugin); const p=await welt(ctx,()=>{ localStorage.setItem('luno.ki.an','0'); localStorage.setItem('luno.ki.name','0'); });
  const np=()=>p.evaluate(()=>({anrufe:__np.anrufe.map(a=>(a.teil?'T':'E')+(a.geraet?'G':'N')+(a.alt?'':'!')+'@'+a.zustand),abgelehnt:__np.abgelehnt.slice(),stopps:__np.stopps,force:__np.force,zustand:__np.zustand}));
  const leer=()=>p.evaluate(()=>{ __np.anrufe=[]; __np.abgelehnt=[]; __np.stopps=0; __np.force=0; __np.plan=[]; });
  // B1 normal: Zwischenergebnisse, Sprechpause beendet, Antwort kommt
  await p.evaluate(()=>window.__mynaStill&&__mynaStill()); await p.waitForTimeout(300); const playsB=await p.evaluate(()=>window.__plays);
  await leer(); const t1=Date.now(); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>window.__np.zustand==='aktiv',null,{timeout:6000}).catch(()=>{}); await p.waitForTimeout(250); const b1=await st(p); await frei(p); const d1=Date.now()-t1, b1b=await st(p), n1=await np();
  ok('B1 App: Myna-Knopf hört zu, Sprechpause beendet, Antwort kommt',b1.an&&b1b.last==='frage:witz',{last:b1b.last,ms:d1,anrufe:n1.anrufe,stopps:n1.stopps});
  await p.waitForTimeout(400); ok('B1 App: Myna SPRICHT die Antwort (wird nicht verschluckt)',(await p.evaluate(()=>window.__plays))>playsB,{gesprochen:(await p.evaluate(()=>window.__plays))-playsB});
  if(NEU) ok('B1 App: «direkt auf dem Gerät» zuerst, bewährte Erkennung, mit Zwischenergebnissen',n1.anrufe.length===1&&n1.anrufe[0].startsWith('TG@idle'),n1.anrufe);
  // B4 Start direkt nach einem Stopp (Gerät braucht 1,5 s zum Beenden) → kein «already running»
  await zurueck(p); await leer(); await p.evaluate(()=>{ __np.stopMs=1500; __np.plan=[{typ:'stumm',ms:30000},{typ:'teile',teile:[[300,'wie viele taler'],[700,'wie viele taler habe ich']]}]; });
  await tipp(p,'#rg-myna'); if(NEU){ await p.waitForTimeout(900); await tipp(p,'#rg-myna'); await frei(p,5000); } else { await frei(p,12000); }   // alter Stand: läuft in die 8-s-Grenze, danach «Stopp»
  await p.waitForTimeout(250); await zurueck(p); await tipp(p,'#rg-myna'); await p.waitForTimeout(600); const b4=await st(p); await frei(p,14000); const b4b=await st(p), n4=await np();
  ok('B4 App: gleich nach dem Beenden nochmal tippen → hört wieder zu (kein sofortiges Abfallen)',b4.an&&b4b.last==='frage:taler'&&!n4.abgelehnt.length,{nach06s:b4.an,last:b4b.last,abgelehnt:n4.abgelehnt,banner:b4b.banner.slice(0,40)});
  await p.evaluate(()=>{ __np.stopMs=900; }); await p.waitForTimeout(1800);
  // B3 Gerät meldet «already running» (hängende Sitzung) → beenden und neu starten
  await zurueck(p); await leer(); await p.evaluate(()=>{ __np.plan=[{typ:'belegt'}]; }); await tipp(p,'#rg-myna'); await frei(p,14000); const b3=await st(p), n3=await np();
  ok('B3 App: Gerät meldet «belegt» → wird beendet und neu gestartet',b3.last==='frage:witz',{last:b3.last,abgelehnt:n3.abgelehnt,forceStop:n3.force,banner:b3.banner.slice(0,40)});
  // B5 Sitzung reisst zweimal gleich am Anfang ab → dritter Versuch mit der normalen Erkennung des Geräts
  await p.waitForTimeout(1500); await zurueck(p); await leer(); await p.evaluate(()=>{ __np.plan=[{typ:'abriss',ms:250},{typ:'abriss',ms:250}]; }); await tipp(p,'#rg-myna'); await p.waitForTimeout(900); const b5=await st(p); await frei(p,16000); const b5b=await st(p), n5=await np();
  ok('B5 App: Zuhören reisst zweimal sofort ab → Knopf bleibt an, dritter Versuch klappt',b5.an&&b5b.last==='frage:witz',{nach09s:b5.an,last:b5b.last,anrufe:n5.anrufe,banner:b5b.banner.slice(0,40)});
  await ctx.close();
  // B2 Gerät kann die Sprache nicht «auf dem Gerät» erkennen → normale Erkennung des Geräts
  const ctx2=await neu(appPlugin); const q=await welt(ctx2,()=>{ localStorage.setItem('luno.ki.an','0'); __np.geraetOk=false; });
  await tipp(q,'#rg-myna'); await q.waitForTimeout(700); const b2=await st(q); await frei(q,14000); const b2b=await st(q), n2=await q.evaluate(()=>({anrufe:__np.anrufe.map(a=>(a.teil?'T':'E')+(a.geraet?'G':'N')),abgelehnt:__np.abgelehnt.slice()}));
  ok('B2 App: Gerät kann nicht «auf dem Gerät» erkennen → Knopf bleibt an, normale Erkennung des Geräts',b2.an&&b2b.last==='frage:witz',{last:b2b.last,anrufe:n2.anrufe,abgelehnt:n2.abgelehnt,banner:b2b.banner.slice(0,40)});
  // B8 Sprechen-Knopf: richtiges Wort zählt sofort (Zwischenergebnis), nicht erst nach der Sprechpause
  await zurueck(q); await q.evaluate(()=>{ __np.plan=[{typ:'richtig',ms:500}]; }); const c0=await q.evaluate(()=>window.__rg.boost||0); await sprechen(q); await q.waitForFunction(()=>document.querySelector('#rg-mic').classList.contains('on'),null,{timeout:15000}).catch(()=>{}); const t8=Date.now();
  await q.waitForFunction(()=>!document.querySelector('#rg-mic').classList.contains('on'),null,{timeout:9000}).catch(()=>{}); const d8=Date.now()-t8; await frei(q,20000); const c1=await q.evaluate(()=>window.__rg.boost||0);
  ok('B8 App: Sprechen-Knopf erkennt das richtige Wort',c1>c0,{boost:[c0,c1],msBisErkannt:d8});
  // B9 Spracherkennung des Geräts ist aus → Myna: Hilfe für die Eltern · Sprechen: Tipp-Aufgabe statt stillem Abbruch
  await zurueck(q); await q.evaluate(()=>{ __np.dienstAus=true; }); await tipp(q,'#rg-myna'); await frei(q,8000); await q.waitForTimeout(300); const b9=await st(q);
  ok('B9 App: Spracherkennung des Geräts ist aus → Hilfe «Spracherkennung einschalten»',/Spracherkennung/.test(b9.hilfe||''),{hilfe:b9.hilfe,banner:b9.banner.slice(0,50)});
  await zurueck(q); await sprechen(q); await q.waitForFunction(()=>/tippen stattdessen/.test((document.querySelector('#rg-banner')||{}).innerText||'')||!!document.querySelector('.rg-mhelp'),null,{timeout:15000}).catch(()=>{}); const b9b=await st(q);
  await q.waitForFunction(()=>!!document.querySelector('[data-mic]'),null,{timeout:9000}).catch(()=>{}); const tippAufgabe=await q.evaluate(()=>!!document.querySelector('[data-mic]'));
  ok('B9 App: Sprechen-Knopf → «Wir tippen stattdessen!» und Tipp-Aufgabe',/tippen stattdessen/.test(b9b.banner)&&tippAufgabe,{banner:b9b.banner.slice(0,70),tippAufgabe});
  await ctx2.close();
  // B6 Erlaubnis fehlt → sofort Eltern-Hilfe (ohne «nochmal tippen»)
  const ctx3=await neu(appPlugin); const r=await welt(ctx3,()=>{ localStorage.setItem('luno.ki.an','0'); __np.erlaubnis='denied'; });
  await tipp(r,'#rg-myna'); await frei(r,8000); await r.waitForTimeout(300); const b6=await st(r);
  ok('B6 App: Mikrofon nicht erlaubt → Hilfe für Mama und Papa (Myna-Knopf)',/Mikrofon erlauben/.test(b6.hilfe||''),{hilfe:b6.hilfe,banner:b6.banner.slice(0,50)});
  await zurueck(r); const t6=Date.now(); await sprechen(r); await r.waitForFunction(()=>!!document.querySelector('.rg-mhelp'),null,{timeout:14000}).catch(()=>{}); const b6b=await st(r);
  ok('B6 App: Mikrofon nicht erlaubt → Hilfe für Mama und Papa (Sprechen-Knopf)',/Mikrofon erlauben/.test(b6b.hilfe||''),{hilfe:b6b.hilfe,ms:Date.now()-t6});
  await ctx3.close();
  // B7 Ereignisse des Plugins kommen nicht an → App schaltet auf «nur Endergebnis» und es klappt trotzdem
  const ctx4=await neu(appPlugin); const u=await welt(ctx4,()=>{ localStorage.setItem('luno.ki.an','0'); __np.ohneEreignisse=true; __np.standard={typ:'teile',teile:[[300,'erzähl mir einen witz']],endeMs:1200}; });
  await tipp(u,'#rg-myna'); await frei(u,20000); const b7=await st(u), n7=await u.evaluate(()=>__np.anrufe.map(a=>(a.teil?'T':'E')+(a.geraet?'G':'N')));
  ok('B7 App: ohne Ereignisse des Plugins → Rückfall auf «nur Endergebnis» klappt',b7.last==='frage:witz',{last:b7.last,anrufe:n7,banner:b7.banner.slice(0,40)});
  if(NEU) console.log('    Protokoll (Auszug): '+(await protokoll(u)).slice(-5).join(' | '));
  await ctx4.close(); }

 /* ================= C  Freies Gespräch ================= */
 if(NUR.includes('C')){ console.log('\nC  Freies Gespräch (Vermittler und Azure nachgebildet)');
  const ctx=await neu(browserSR,LETTER); const tickets=[]; let ticketStatus=200;
  await ctx.route('https://myna.test.workers.dev/**',async r=>{ const u=r.request().url(), h={'access-control-allow-origin':'*'};
    if(u.endsWith('/pruefen')) return r.fulfill({status:200,contentType:'application/json',headers:h,body:'{"flagged":false}'}); if(u.endsWith('/verbrauch')) return r.fulfill({status:200,contentType:'application/json',headers:h,body:'{"ok":true}'});
    tickets.push(1); if(ticketStatus!==200) return r.fulfill({status:ticketStatus,contentType:'application/json',headers:h,body:'{"fehler":"kaputt"}'});
    r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify({ticket:'T.sig',url:'wss://myna.test.workers.dev/live?t=T.sig',anbieter:'azure',modell:'gpt-realtime-mini',moderation:true})}); });
  const p=await welt(ctx,()=>{ localStorage.setItem('luno.ki.an','1'); localStorage.setItem('luno.ki.limit','30'); localStorage.setItem('luno.ki.name','0'); });
  await p.evaluate(()=>{ MynaLive._setzeZeit(0); window.__wsZu=false; window.__wsAll=[]; window.__gum={echt:navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices),plan:[],n:0};
    navigator.mediaDevices.getUserMedia=c=>{ __gum.n++; const f=__gum.plan.shift(); if(f){ const e=new Error(f); e.name=f; return Promise.reject(e); } return __gum.echt(c); };
    window.__MynaWS=class{ constructor(u,pr){ this.url=u; this.readyState=0; window.__ws=this; window.__wsAll.push(this); this.sent=[]; setTimeout(()=>{ if(window.__wsZu){ this.readyState=3; this.onclose&&this.onclose(); return; } this.readyState=1; this.onopen&&this.onopen(); this.recv({type:'session.created',session:{}}); this.recv({type:'myna.bereit'}); },60); }
      send(d){ this.sent.push(JSON.parse(d)); } recv(o){ this.onmessage&&this.onmessage({data:JSON.stringify(o)}); } close(){ this.readyState=3; this.onclose&&this.onclose(); } };
    window.__mynaKi={vermittler:'https://myna.test.workers.dev',verzoegerungMs:200,stilleSekunden:60}; });
  // C1 Mikrofon gesperrt → Hilfe für die Eltern (vorher: Knopf ging still aus)
  await p.evaluate(()=>{ __gum.plan=['NotAllowedError']; __sr.plan=[{typ:'fehler',fehler:'not-allowed',ms:30}]; }); const k0=tickets.length; await tipp(p,'#rg-myna'); await frei(p,12000); await p.waitForTimeout(300); const c1=await st(p);
  ok('C1 Frei reden, Mikrofon gesperrt → Hilfe für Mama und Papa',!!c1.hilfe&&!c1.liveAktiv,{hilfe:c1.hilfe,banner:c1.banner.slice(0,50)}); if(NEU) ok('C1 … und es wird dafür kein Gesprächs-Ticket verbraucht',tickets.length===k0,{tickets:tickets.length-k0});
  // C2 Mikrofon kurz belegt → zweiter Versuch → Gespräch läuft, Ton ruht
  await zurueck(p); await p.evaluate(()=>{ __gum.plan=['NotReadableError']; __sr.plan=[]; }); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>MynaLive.aktiv()&&window.__ws&&window.__ws.sent.length>0,null,{timeout:9000}).catch(()=>{}); await p.waitForTimeout(500); const c2=await st(p);
  ok('C2 Frei reden, Mikrofon kurz belegt → zweiter Versuch, Gespräch läuft',c2.liveAktiv&&c2.an,{aktiv:c2.liveAktiv,knopf:c2.an,banner:c2.banner.slice(0,40)});
  if(NEU) ok('C2 Im freien Gespräch ruhen Musik und Geräusche',c2.ruhig&&c2.ton==='suspended',{ruhig:c2.ruhig,ton:c2.ton});
  // C4 nochmal antippen = Gespräch beenden
  if(c2.liveAktiv){ await tipp(p,'#rg-myna'); await p.waitForTimeout(900); const c4=await st(p); ok('C4 Leuchtenden Myna-Knopf nochmal antippen → freies Gespräch endet',!c4.liveAktiv&&!c4.an&&!c4.chatOn&&(!NEU||!c4.ruhig),{aktiv:c4.liveAktiv,knopf:c4.an,ruhig:c4.ruhig}); }
  // C6 Tageslimit kommt vom Vermittler mitten im Gespräch → Myna SAGT den Satz (wird nicht verschluckt), Knopf aus
  if(NEU){ await p.waitForTimeout(500); await zurueck(p); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>MynaLive.aktiv()&&window.__ws&&window.__ws.readyState===1,null,{timeout:9000}).catch(()=>{}); await p.waitForTimeout(700);
    const v=await p.evaluate(()=>{ const n=window.__plays; window.__ws.recv({type:'myna.ende',grund:'limit'}); return n; }); await p.waitForTimeout(1500); const c6=await st(p), n6=await p.evaluate(()=>window.__plays);
    ok('C6 Tageslimit mitten im Gespräch → Myna sagt es laut, Knopf geht aus',/Schluss mit Plaudern/.test(c6.banner)&&!c6.liveAktiv&&!c6.an&&n6>v,{banner:c6.banner.slice(0,50),gesprochen:n6-v}); await p.evaluate(()=>{ MynaLive._setzeZeit(0); window.__mynaStill&&__mynaStill(); }); await p.waitForTimeout(1500); }
  // C3 Verbindung kommt nicht zustande → Myna sagt es und hört mit den festen Sätzen zu (Knopf bleibt an)
  await p.waitForTimeout(600); await zurueck(p); await p.evaluate(()=>{ window.__wsZu=true; __sr.plan=[{typ:'text',ms:1200,text:'Erzähl mir einen Witz'}]; }); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>/frei reden/.test((document.querySelector('#rg-banner')||{}).innerText||''),null,{timeout:11000}).catch(()=>{}); const c3=await st(p); await frei(p,16000); const c3b=await st(p);
  ok('C3 Frei reden, Verbindung klappt nicht → Meldung, dann feste Sätze',/frei reden/.test(c3.banner)&&c3b.last==='frage:witz',{meldung:c3.banner.slice(0,60),last:c3b.last});
  // C5 Vermittler antwortet mit Fehler → Meldung, dann feste Sätze
  await zurueck(p); ticketStatus=500; await p.evaluate(()=>{ window.__wsZu=false; __sr.plan=[{typ:'text',ms:1000,text:'Wie viele Taler habe ich'}]; }); await tipp(p,'#rg-myna'); await p.waitForFunction(()=>/frei reden/.test((document.querySelector('#rg-banner')||{}).innerText||''),null,{timeout:9000}).catch(()=>{}); const c5=await st(p); await frei(p,16000); const c5b=await st(p);
  ok('C5 Frei reden, Vermittler meldet Fehler → Meldung, dann feste Sätze',/frei reden/.test(c5.banner)&&c5b.last==='frage:taler'&&(!NEU||!c5b.ruhig),{meldung:c5.banner.slice(0,60),last:c5b.last});
  if(NEU){ const br=await p.evaluate(()=>Mikro.bericht()); ok('Fehlerbericht der Eltern nennt die Gründe',/mikrofon/i.test(br)&&/nicht gestartet/.test(br),br.split('\n').length+' Zeilen'); console.log('    Protokoll (Auszug): '+br.split('\n').slice(-6).join(' | ')); }
  await ctx.close(); }

 const schlecht=R.filter(x=>!x.gut); console.log('\n'+(schlecht.length?'❌ '+schlecht.length+' von '+R.length+' nicht bestanden':'✅ alle '+R.length+' bestanden')+' · Seitenfehler: '+errs.length+(errs.length?' '+JSON.stringify(errs.slice(0,3)):''));
 await b.close(); process.exit(schlecht.length||errs.length?1:0); })().catch(e=>{ console.log('TESTFEHLER',e.message.slice(0,600)); process.exit(2); });
