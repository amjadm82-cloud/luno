/* MynaLingua – Myna spricht frei (LIVE) · nur wenn die Eltern es einschalten
   Store-Version: OpenAI Realtime (gpt-realtime-mini) über den Myna-Vermittler. Gemini Live nur zum Testen zuhause
   (js/myna-gemini.js – ist in Store-Builds gar nicht enthalten; die Store-App lehnt «gemini» zusätzlich ab).
   Ablauf: Ticket beim Myna-Vermittler holen (Schlüssel liegt nur dort) → WebSocket direkt zu Google → Mikrofon 16 kHz rein,
   Mynas Stimme 24 kHz raus. Jede Antwort läuft mit kurzer Verzögerung (config/myna-ki.json → verzoegerungMs), damit der
   eigene Wortfilter die Mitschrift prüfen kann, BEVOR das Kind sie hört. Treffer → Ton aus, sicherer Satz, Gespräch zu Ende.
   Nichts wird gespeichert (keine Aufnahmen, keine Texte). Ohne Internet / ohne Elternschalter: feste Sätze wie bisher (js/gespraech.js).
   Eltern-Schalter (localStorage): luno.ki.an="1" freies Gespräch · luno.ki.sprachen="1" andere Sprachen · luno.ki.name="1" Myna hört auf ihren Namen
   · luno.ki.limit = Minuten freies Reden pro Kind und Tag (Standard 30, 0 = kein freies Reden)
   Kosten sparen: Ton wird nur gesendet, wenn das Kind spricht (Sprach-Erkennung im Gerät, VAD) – Stille geht nicht raus.
   Gezählt wird nur echte Verbindungszeit (pro Kind und Tag, lokal + anonym im Vermittler: nur Minuten/Tokens, keine Inhalte).
   MynaLive.ready() · MynaLive.possible() · MynaLive.start({sprache, aktion(typ,wert), banner(t), ende()}) · MynaLive.stop() · MynaLive.lern()
   MynaWake.start(cb) / MynaWake.stop() – hört im Leerlauf auf «Myna» (Spracherkennung des Geräts, nichts wird gesendet). */
(function(){
  const LS={get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }};
  const native=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  let C=null; const ready=async()=>{ if(C) return C; try{ C=await fetch("config/myna-ki.json",{cache:"no-cache"}).then(r=>r.json()); }catch(e){ C={}; } if(window.__mynaKi) C=Object.assign({},C,window.__mynaKi); return C; };
  const an=()=>LS.get("luno.ki.an")==="1", sprachenFrei=()=>LS.get("luno.ki.sprachen")==="1", nameAn=()=>LS.get("luno.ki.name")==="1";
  const lern=()=>{ const l=LS.get("luno.ki.lern"); return sprachenFrei()&&l&&l!=="de"?l:null; };
  /* ---------- Tageslimit pro Kind ---------- */
  const heute=()=>{ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  const profil=()=>{ try{ const a=window.MynaFamily&&MynaFamily.active&&MynaFamily.active(); return (a&&a.id)||"kind"; }catch(e){ return "kind"; } };
  function kindId(){ const k="luno.ki.kind."+profil(); let v=LS.get(k); if(!v||!/^[a-z0-9]{8,24}$/.test(v)){ v=""; const a="abcdefghijklmnopqrstuvwxyz0123456789"; for(let i=0;i<16;i++) v+=a[Math.floor(Math.random()*36)]; LS.set(k,v); } return v; }
  const limitMin=()=>{ const v=LS.get("luno.ki.limit"); const n=v==null||v===""?30:+v; return isFinite(n)&&n>=0?n:30; };
  function zeitHeute(){ try{ const z=JSON.parse(LS.get("luno.ki.zeit."+profil())||"null"); return z&&z.tag===heute()?z.s:0; }catch(e){ return 0; } }
  function zeitPlus(sek){ const s=zeitHeute()+sek; LS.set("luno.ki.zeit."+profil(),JSON.stringify({tag:heute(),s:Math.round(s*10)/10})); return s; }
  const restSek=()=>Math.max(0,limitMin()*60-zeitHeute()), limitErreicht=()=>restSek()<=0;
  const limitSatz=sp=>sp==="en"?"That's enough chatting for today – see you tomorrow!":sp==="ar"?"انتهى وقت الكلام لليوم، نلتقي غدًا!":"Für heute ist Schluss mit Plaudern, morgen wieder!";
  const possible=()=>!!(C&&C.vermittler&&an()&&!limitErreicht()&&navigator.onLine!==false&&(!native()||C.inApp!==false)&&window.WebSocket&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);

  /* ---------- eigener Wort-/Themenfilter ---------- */
  const norm=t=>(" "+String(t||"").toLowerCase().replace(/[.,!?;:«»"“”„()\-–]/g," ").replace(/\s+/g," ")+" ");
  function blockiert(text,spr){ const f=(C&&C.filter)||{}, t=norm(text), arab=/[\u0600-\u06FF]/.test(text);
    const listen=[f.de||[]]; if(spr==="en"||lern()==="en"||/\b(the|you|and|is)\b/i.test(text)) listen.push(f.en||[]); if(arab) listen.push(f.ar||[]);
    for(const l of listen) for(const w of l){ if(arab&&/[\u0600-\u06FF]/.test(w)){ if(t.includes(w)) return w; } else if(t.includes(" "+w+" ")) return w; } return null; }
  function sprachWunsch(text){ const s=(C&&C.sprachen)||{}, t=norm(text); for(const k in s) if(s[k].some(w=>t.includes(" "+w+" ")||(/[\u0600-\u06FF]/.test(w)&&t.includes(w)))) return k; return null; }

  /* ---------- Anbieter (Transport) ---------- */
  const TR=window.MynaLiveTransport=window.MynaLiveTransport||{};
  /* OpenAI Realtime (GA) per WebSocket mit Einmal-Schlüssel (ek_…). Ton 24 kHz PCM16. Keine Server-Sprecherkennung:
     die App erkennt selbst, wann das Kind spricht (VAD), schickt nur dann Ton und schliesst mit commit + response.create ab. */
  TR.openai={ inRate:24000, moderation:true,
    verbinden:t=>({url:"wss://api.openai.com/v1/realtime?model="+encodeURIComponent(t.modell),protokolle:["realtime","openai-insecure-api-key."+t.ticket]}),
    oeffnen:(ws,t)=>{ /* Sitzung (Systemtext, Werkzeuge, Ton) ist im Ticket fest eingetragen */ },
    audio:(ws,b)=>ws.send(JSON.stringify({type:"input_audio_buffer.append",audio:b})),
    audioEnde:(ws,ms)=>{ if(ms<300){ ws.send(JSON.stringify({type:"input_audio_buffer.clear"})); return; } ws.send(JSON.stringify({type:"input_audio_buffer.commit"})); ws.send(JSON.stringify({type:"response.create"})); },
    gruss:(ws,txt)=>{ ws.send(JSON.stringify({type:"conversation.item.create",item:{type:"message",role:"user",content:[{type:"input_text",text:txt}]}})); ws.send(JSON.stringify({type:"response.create"})); },
    toolAntwort:(ws,id,name,res)=>{ ws.send(JSON.stringify({type:"conversation.item.create",item:{type:"function_call_output",call_id:id,output:JSON.stringify(res)}})); ws.send(JSON.stringify({type:"response.create"})); },
    abbrechen:ws=>{ try{ ws.send(JSON.stringify({type:"response.cancel"})); }catch(e){} },
    lesen(m){ const t=m.type||"", E=[];
      if(t==="session.created"||t==="session.updated") E.push({bereit:1});
      else if(t==="response.output_audio.delta"||t==="response.audio.delta") E.push({audio:m.delta});
      else if(t==="response.output_audio_transcript.delta"||t==="response.audio_transcript.delta") E.push({myna:m.delta||""});
      else if(t==="response.output_audio_transcript.done"||t==="response.audio_transcript.done") E.push({mynaFertig:m.transcript||""});
      else if(t==="conversation.item.input_audio_transcription.completed") E.push({kindFertig:m.transcript||""});
      else if(t==="conversation.item.input_audio_transcription.delta") E.push({kind:m.delta||""});
      else if(t==="response.done"){ const r=m.response||{}, u=r.usage||{}, it=u.input_token_details||{}, ot=u.output_token_details||{};
        (r.output||[]).forEach(o=>{ if(o.type==="function_call"){ let a={}; try{ a=JSON.parse(o.arguments||"{}"); }catch(e){} E.push({tool:{id:o.call_id,name:o.name,args:a}}); } });
        if(u.input_tokens!=null) E.push({nutzung:{einA:+it.audio_tokens||0,einT:Math.max(0,(+u.input_tokens||0)-(+it.audio_tokens||0)),ausA:+ot.audio_tokens||0,ausT:Math.max(0,(+u.output_tokens||0)-(+ot.audio_tokens||0)),cache:+it.cached_tokens||0}});
        E.push({zugFertig:1}); }
      else if(t==="error"){ const c=(m.error||{}).code||""; if(!/buffer_too_small|response_cancel_not_active/.test(c)) E.push({fehler:c||"fehler"}); }
      return E; } };

  /* Azure OpenAI (EU, Store-Version): gleiches Protokoll wie OpenAI, aber über das Relay des Myna-Vermittlers
     (Azure-Schlüssel und Sitzung bleiben im Worker; der Worker zählt Minuten/Tokens selbst und legt bei Limit auf). */
  TR.azure=Object.assign({},TR.openai,{ verbinden:t=>({url:t.url,protokolle:undefined}),
    lesen(m){ if(m.type==="myna.ende") return [{ende:m.grund||"verbindung"}]; if(m.type==="myna.bereit"||m.type==="session.updated") return [{bereit:1}]; /* session.updated: älterer Worker ohne myna.bereit */ if(m.type==="session.created") return []; return TR.openai.lesen(m); } });

  /* ---------- Sitzung ---------- */
  let S=null;
  const zuNum=x=>Math.max(0,+x||0);
  function b64(buf){ let s=""; const a=new Uint8Array(buf); for(let i=0;i<a.length;i+=0x8000) s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000)); return btoa(s); }
  function unb64(s){ const b=atob(s), a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a.buffer; }
  function down16(f32,rate,ziel){ ziel=ziel||16000; const r=rate/ziel, n=Math.floor(f32.length/r), o=new Int16Array(n); for(let i=0;i<n;i++){ const a=Math.floor(i*r), e=Math.min(f32.length,Math.floor((i+1)*r)); let s=0; for(let j=a;j<e;j++) s+=f32[j]; const v=Math.max(-1,Math.min(1,s/Math.max(1,e-a))); o[i]=v<0?v*0x8000:v*0x7FFF; } return o.buffer; }

  async function ticket(o){ const r=await fetch(C.vermittler.replace(/\/$/,"")+"/ticket",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sprache:o.sprache||"de",lern:lern(),frei:sprachenFrei(),kind:kindId(),limitMin:limitMin()})}); if(r.status===429){ const j=await r.json().catch(()=>({})); if(j.fehler==="limit"){ zeitPlus(restSek()); const e=new Error("limit"); e.limit=true; throw e; } } if(!r.ok) throw new Error("vermittler "+r.status); const j=await r.json(); if(!j.ticket) throw new Error("kein ticket"); j.anbieter=j.anbieter||"gemini";
    if(native()&&j.anbieter!=="azure"&&j.anbieter!=="openai") throw new Error("Store-App: nie Gemini"); if(!TR[j.anbieter]) throw new Error("Anbieter fehlt: "+j.anbieter);
    return j; }

  const mlog=(was,info)=>{ try{ window.Mikro&&Mikro.merke("live",was,info); }catch(e){} };
  /* Mikrofon holen. Der Grund eines Fehlschlags wird gemeldet statt verschluckt (vorher: Knopf ging still wieder aus).
     Ist das Mikrofon gerade noch belegt (z. B. hört die Spracherkennung noch einen Moment), wird kurz gewartet und nochmal versucht. */
  async function holeMikro(){ const voll={audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}; let einfach=false;
    for(let i=0;i<3;i++){ try{ return {mic:await navigator.mediaDevices.getUserMedia(einfach?{audio:true}:voll)}; }
      catch(e){ const n=String((e&&e.name)||"Fehler"), m=String((e&&e.message)||"").slice(0,90); mlog("mikrofon",n+(m?" · "+m:"")+" · Versuch "+(i+1));
        if(/NotAllowed|Security|PermissionDenied/i.test(n)) return {grund:"mikrofon-gesperrt",text:n};
        if(/NotFound|DevicesNotFound/i.test(n)) return {grund:"mikrofon-fehlt",text:n};
        if(i>=2) return {grund:"mikrofon",text:n+" "+m};
        if(/Overconstrained|Constraint|TypeError/i.test(n)) einfach=true; else { await new Promise(r=>setTimeout(r,i?350:700)); if(i) einfach=true; } } }
    return {grund:"mikrofon",text:""}; }

  /* Rückgabe: true = Gespräch läuft · false = hier nicht möglich (aus, kein Internet …) · sonst der Grund als Text:
     "limit" · "mikrofon-gesperrt" · "mikrofon-fehlt" · "mikrofon" · "ton" · "ticket" · "verbindung" – die App sagt es dem Kind freundlich. */
  async function start(o){ await ready(); if(!possible()) return false; if(S) stop("neu"); window.MynaWake&&MynaWake.pause();
    const s=S={o,offen:true,mitschrift:"",kindText:"",quellen:[],warte:[],zeit:0,letzte:Date.now(),blockiert:null,beendet:null,
      verbunden:0,gezaehlt:0,einSek:0,ausSek:0,tok:{einA:0,einT:0,ausA:0,ausT:0},vad:{boden:.004,spricht:false,nach:0,vor:null,pakete:0,still:0,ms:0},gehalten:[],frei:false,pruefungen:[]};
    try{ window.Mikro&&Mikro.live(true); }catch(e){}                       /* alle anderen Zuhörer machen Platz; Musik und Geräusche ruhen, solange das Kind mit Myna redet */
    const raus=(grund,text)=>{ const meins=S===s; if(meins){ S=null; s.offen=false; s.beendet=grund; } try{ s.mic&&s.mic.getTracks().forEach(t=>t.stop()); }catch(e){} try{ s.ac&&s.ac.close(); }catch(e){}
      if(meins){ try{ window.Mikro&&Mikro.live(false); }catch(e){} window.__mynaLetzte={grund}; mlog("nicht gestartet",grund+(text?" · "+String(text).slice(0,120):"")); } return meins?grund:false; };
    /* 1. Ton-Ausgang für Mynas Stimme sofort anlegen – noch im Tippen (Safari/iPad lässt Ton sonst nicht zu) */
    try{ s.ac=new (window.AudioContext||window.webkitAudioContext)(); const pr=s.ac.resume(); pr&&pr.catch&&pr.catch(()=>{}); }catch(e){ return raus("ton",e&&e.message); }
    /* 2. zuerst das Mikrofon (die Erlaubnis-Frage gehört zum Tippen; ohne Mikrofon braucht es kein Ticket) */
    const mk=await holeMikro(); if(S!==s){ try{ mk.mic&&mk.mic.getTracks().forEach(t=>t.stop()); }catch(e){} try{ s.ac.close(); }catch(e){} return false; }
    if(!mk.mic) return raus(mk.grund,mk.text); s.mic=mk.mic;
    try{ if(s.ac.state!=="running") await Promise.race([s.ac.resume(),new Promise(r=>setTimeout(r,1500))]); }catch(e){}       /* mit offenem Mikrofon darf der Ton überall starten */
    if(S!==s) return raus("neu");
    /* 3. Ticket beim Myna-Vermittler */
    let t; try{ t=await ticket(o); }catch(e){ console.warn("MynaLive",e); return raus(e.limit?"limit":"ticket",e&&e.message); } if(S!==s) return raus("neu");
    const T=s.T=TR[t.anbieter]; s.anbieter=t.anbieter; s.halten=!!(T.moderation&&t.moderation!==false); window.__mynaAnbieter=t.anbieter;
    const vb=T.verbinden(t); const WSK=window.__MynaWS||WebSocket; const ws=s.ws=vb.protokolle?new WSK(vb.url,vb.protokolle):new WSK(vb.url);
    let bereitNein=null; const bereit=new Promise((res,rej)=>{ s.bereit=res; bereitNein=rej; ws.onerror=()=>rej(new Error("ws")); setTimeout(()=>rej(new Error("timeout")),9000); });
    ws.onopen=()=>{ T.oeffnen(ws,t); };
    ws.onmessage=async ev=>{ let d=ev.data; if(typeof d!=="string") d=d.text?await d.text():new TextDecoder().decode(d); let m; try{ m=JSON.parse(d); }catch(e){ return; } if(S!==s) return; T.lesen(m).forEach(e=>ereignis(s,e)); };
    ws.onclose=()=>{ if(S!==s) return; if(!s.verbunden&&!s.blockiert){ bereitNein&&bereitNein(new Error("geschlossen")); return; } ende(s.blockiert?"filter":"verbindung"); };
    try{ await bereit; }catch(e){ mlog("verbindung",e&&e.message); if(S===s){ ende("verbindung",true); return "verbindung"; } return false; } if(S!==s) return false;
    mlog("verbunden",t.anbieter+" · Ton "+s.ac.state+" "+s.ac.sampleRate+" Hz");
    // Mikrofon → 16 kHz PCM
    const src=s.ac.createMediaStreamSource(s.mic), pr=s.proc=s.ac.createScriptProcessor(4096,1,1), still=s.ac.createGain(); still.gain.value=0;
    const senden=buf=>{ T.audio(ws,b64(down16(buf,s.ac.sampleRate,T.inRate))); const d=buf.length/s.ac.sampleRate; s.einSek+=d; s.vad.pakete++; s.vad.ms+=d*1000; };
    pr.onaudioprocess=e=>{ if(!s.offen||ws.readyState!==1) return; const v=s.vad, roh=e.inputBuffer.getChannelData(0), dauer=roh.length/s.ac.sampleRate, buf=window.__mynaMikro?window.__mynaMikro(roh.length):new Float32Array(roh);
      if(s.quellen.length){ v.vor=null; return; } /* während Myna spricht: nichts senden (Echo, Kosten) */
      let q=0; for(let i=0;i<buf.length;i++) q+=buf[i]*buf[i]; const rms=Math.sqrt(q/buf.length), schwelle=Math.max(C.vadMin||.012,v.boden*3);
      if(rms>schwelle){ if(!v.spricht){ v.spricht=true; v.ms=0; if(v.vor) senden(v.vor); } v.nach=(C.vadNachMs||800)/1000; s.letzte=Date.now(); senden(buf); }
      else { v.boden=v.boden*.95+rms*.05; if(v.spricht){ v.nach-=dauer; senden(buf); if(v.nach<=0){ v.spricht=false; T.audioEnde(ws,v.ms); } } else v.still++; }
      v.vor=buf; };
    src.connect(pr); pr.connect(still); still.connect(s.ac.destination);
    // Begrüssung: «Was willst du?»
    const g=o.gruss||(o.sprache==="en"?"What do you want?":o.sprache==="ar"?"ماذا تريد؟":"Was willst du?");
    T.gruss(ws,"(Das Kind hat dich gerufen. Sag genau: «"+g+"» und warte, was das Kind sagt.)");
    s.uhr=setInterval(()=>{ if(S!==s) return clearInterval(s.uhr); const max=(C.maxMinuten||8)*60e3, ruhe=(C.stilleSekunden||25)*1e3;
      try{ if(s.ac.state!=="running"&&s.ac.state!=="closed") s.ac.resume().catch(()=>{}); }catch(e){}                       /* iPad: nach einer Unterbrechung (Systemton, Anruf) weiterhören */
      if(Date.now()-s.start>max) return tschuess(s);
      if(s.verbunden){ const jetzt=(Date.now()-s.verbunden)/1000, neu=jetzt-s.gezaehlt; s.gezaehlt=jetzt; zeitPlus(neu); if(limitErreicht()) return limitEnde(s); } if(!s.quellen.length&&!s.warte.length&&!s.gehalten.length&&Date.now()-s.letzte>ruhe) tschuess(s); },1000);
    s.start=Date.now(); o.banner&&o.banner("🐦 "+g); return true; }

  const sag=(s,t)=>{ try{ window.Mikro&&Mikro.live(false); }catch(e){} s.o.sagen&&s.o.sagen(t); };   /* Mynas Schluss-Satz: das Mikrofon ist ab hier zu */
  function zaehleTokens(s,n){ s.tok.einA+=zuNum(n.einA); s.tok.einT+=zuNum(n.einT); s.tok.ausA+=zuNum(n.ausA); s.tok.ausT+=zuNum(n.ausT); s.tok.cache=(s.tok.cache||0)+zuNum(n.cache); }
  function limitEnde(s){ if(S!==s) return; const t=limitSatz(s.o.sprache); leeren(s); s.o.banner&&s.o.banner("🐦 "+t); sag(s,t); ende("limit"); }
  function melden(s){ if(!C||!C.vermittler||!s.verbunden) return; const sek=s.gezaehlt; if(sek<=0) return;
    const body=JSON.stringify({kind:kindId(),sekunden:Math.round(sek),ein:Math.round(s.einSek),aus:Math.round(s.ausSek),tokEinA:s.tok.einA,tokEinT:s.tok.einT,tokAusA:s.tok.ausA,tokAusT:s.tok.ausT,tokCache:s.tok.cache||0,anbieter:s.anbieter});
    window.__mynaMeldung=JSON.parse(body); try{ fetch(C.vermittler.replace(/\/$/,"")+"/verbrauch",{method:"POST",headers:{"content-type":"application/json"},body,keepalive:true}).catch(()=>{}); }catch(e){} }
  function tschuess(s){ if(S!==s) return; const t=s.o.sprache==="en"?"Bye! Call me anytime: just say Myna!":s.o.sprache==="ar"?"إلى اللقاء!":"Tschüss! Ruf mich, wenn du willst: sag einfach Myna!"; s.o.banner&&s.o.banner("🐦 "+t); sag(s,t); ende("zeit"); }

  /* ---------- Ereignisse (für alle Anbieter gleich) ---------- */
  function ereignis(s,e){ if(S!==s) return;
    if(e.bereit){ if(!s.verbunden){ s.verbunden=Date.now(); s.bereit&&s.bereit(); } return; }
    if(e.nutzung) zaehleTokens(s,e.nutzung);
    if(e.kind){ s.kindText+=e.kind; s.letzte=Date.now(); }
    if(e.kindFertig!=null){ const k=e.kindFertig||s.kindText; s.kindText=k; s.letzte=Date.now(); if(k&&s.halten) s.pruefungen.push(pruefen(s,k,"kind")); }
    if(e.myna){ s.mitschrift+=e.myna; const w=blockiert(s.mitschrift,s.o.sprache); if(w){ sperren(s,w); return; } if(!s.halten) s.o.banner&&s.o.banner("🐦 "+s.mitschrift.trim().slice(-160)); }
    if(e.audio) puffer(s,e.audio);
    if(e.mynaFertig!=null){ const t=e.mynaFertig||s.mitschrift; const w=blockiert(t,s.o.sprache); if(w){ sperren(s,w); return; } if(s.halten) freigeben(s,t); }
    if(e.unterbrochen) leeren(s);
    if(e.tool){ const f=e.tool, res=werkzeug(s,f.name,f.args||{}); try{ s.T.toolAntwort(s.ws,f.id,f.name,res); }catch(x){} }
    if(e.zugFertig){ s.zug=(s.zug||0)+1; s.letzte=Date.now(); merke(s.mitschrift); s.mitschrift=""; const k=s.kindText; s.kindText=""; if(!s.halten||s.frei) s.frei=false;
      const l=k&&sprachWunsch(k); if(l&&/(will|möchte|lernen|lern|want|learn|أريد|تعلم)/i.test(k)) waehlen(s,l,false); }
    if(e.weg) setTimeout(()=>{ if(S===s) tschuess(s); },500);
    if(e.ende){ if(e.ende==="limit") return limitEnde(s); return ende(e.ende); }
    if(e.fehler) console.warn("MynaLive Fehler",e.fehler); }

  /* ---------- Inhaltsfilter (Moderation) vor der Wiedergabe: Kind-Aussage und Mynas Antwort ---------- */
  async function pruefen(s,text,rolle){ if(!C.vermittler) return {ok:true}; try{
      const r=await fetch(C.vermittler.replace(/\/$/,"")+"/pruefen",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:String(text).slice(0,2000),rolle,kind:kindId()})});
      const j=await r.json(); if(j&&j.flagged){ notiz(rolle,text,j.kategorien||[]); return {ok:false,rolle,kategorien:j.kategorien||[]}; } return {ok:true}; }
    catch(e){ return {ok:!C.strengOhnePruefung}; } }
  async function freigeben(s,text){ const zug=s.zug||0, alle=[...s.pruefungen,pruefen(s,text,"myna")]; s.pruefungen=[]; const res=await Promise.all(alle); if(S!==s) return;
    const schlecht=res.find(r=>!r.ok); if(schlecht){ if(schlecht.rolle==="kind") hilfe(s); else sperren(s,"moderation"); return; }
    s.o.banner&&s.o.banner("🐦 "+String(text).trim().slice(-160)); if((s.zug||0)===zug) s.frei=true; const g=s.gehalten; s.gehalten=[]; g.forEach(ab=>spielen(s,ab)); }
  function hilfe(s){ s.blockiert="kind"; leeren(s); s.T.abbrechen&&s.T.abbrechen(s.ws); const sp=s.o.sprache;
    const t=sp==="en"?"That sounds important. Please go to Mum or Dad or another grown-up you trust right now.":sp==="ar"?"هذا مهم. اذهب الآن إلى ماما أو بابا أو شخص كبير تثق به.":"Das klingt wichtig. Geh bitte jetzt zu Mama, Papa oder einem anderen Erwachsenen, dem du vertraust.";
    s.o.banner&&s.o.banner("🐦 "+t); sag(s,t); ende("hilfe"); }
  /* Meldeweg: Treffer und die letzten Myna-Antworten bleiben NUR auf diesem Gerät (24 h), sichtbar im Elternbereich zum Melden */
  function notiz(rolle,text,kat){ try{ const l=JSON.parse(LS.get("luno.ki.meldungen")||"[]"); l.unshift({zeit:Date.now(),rolle,kat,text:String(text).slice(0,400)}); LS.set("luno.ki.meldungen",JSON.stringify(l.slice(0,20))); }catch(e){} }
  function merke(text){ text=String(text||"").trim(); if(!text) return; try{ const l=JSON.parse(LS.get("luno.ki.verlauf")||"[]").filter(x=>Date.now()-x.zeit<864e5); l.unshift({zeit:Date.now(),text:text.slice(0,400)}); LS.set("luno.ki.verlauf",JSON.stringify(l.slice(0,5))); }catch(e){} }
  const verlauf=()=>{ try{ return JSON.parse(LS.get("luno.ki.verlauf")||"[]").filter(x=>Date.now()-x.zeit<864e5); }catch(e){ return []; } };
  const meldungen=()=>{ try{ return JSON.parse(LS.get("luno.ki.meldungen")||"[]").filter(x=>Date.now()-x.zeit<30*864e5); }catch(e){ return []; } };
  function meldenEmail(text){ const b="Problem mit einer Myna-Antwort (MynaLingua)\n\nZeit: "+new Date().toLocaleString()+"\nAntwort: "+String(text||"").slice(0,400)+"\n\nWas war das Problem?\n";
    location.href="mailto:support@mynalingua.com?subject="+encodeURIComponent("Myna-Antwort melden")+"&body="+encodeURIComponent(b); }

  function werkzeug(s,name,a){ const akt=s.o.aktion||(()=>false);
    if(name==="geheZu"){ setTimeout(()=>akt("ort",a.ort),1500); return {ok:true}; }
    if(name==="spielStarten"){ setTimeout(()=>{ ende("spiel"); akt("spiel",a.spiel); },2500); return {ok:true}; }
    if(name==="lernSpracheWaehlen") return waehlen(s,String(a.sprache||"").slice(0,5).toLowerCase(),true);
    if(name==="gespraechBeenden"){ setTimeout(()=>ende("tschuess"),2500); return {ok:true}; }
    return {ok:false}; }
  function waehlen(s,l,ausModell){ if(!sprachenFrei()&&l!=="de") return {ok:false,grund:"Die Eltern haben andere Sprachen noch nicht eingeschaltet. Sag dem Kind: Frag Mama oder Papa."};
    if(LS.get("luno.ki.lern")===l) return {ok:true};
    LS.set("luno.ki.lern",l); s.o.aktion&&s.o.aktion("sprache",l);
    // neue Sitzung mit Lern-Anweisung (der Kinderschutz-Text kommt immer vom Vermittler)
    setTimeout(()=>{ if(S!==s) return; const o=s.o; ende("sprache",true); start(Object.assign({},o,{gruss:o.sprache==="en"?"Let's go!":"Los geht's!"})).then(r=>{ if(r!==true){ try{ window.Mikro&&Mikro.live(false); }catch(e){} o.sprichtGerade&&o.sprichtGerade(false); o.ende&&o.ende(typeof r==="string"?r:"verbindung"); window.MynaWake&&MynaWake.resume(); } }); },ausModell?2600:600);
    return {ok:true}; }

  // Wiedergabe mit Verzögerung: der Filter prüft die Mitschrift, bevor das Kind etwas hört
  function puffer(s,data){ if(s.blockiert) return; const buf=unb64(data), i16=new Int16Array(buf), ab=s.ac.createBuffer(1,i16.length,24000), ch=ab.getChannelData(0);
    for(let i=0;i<i16.length;i++) ch[i]=i16[i]/0x8000; s.ausSek+=i16.length/24000;
    if(s.halten&&!s.frei){ s.gehalten.push(ab); return; } /* OpenAI: erst abspielen, wenn Moderation (Kind + Myna) ok ist */ const id=setTimeout(()=>{ s.warte=s.warte.filter(x=>x!==id); spielen(s,ab); },C.verzoegerungMs||600); s.warte.push(id); }
  function spielen(s,ab){ if(S!==s||s.blockiert) return; const q=s.ac.createBufferSource(); q.buffer=ab; const g=s.ac.createGain(); g.gain.value=(window.__mynaVol!=null?window.__mynaVol:1); q.connect(g); g.connect(s.ac.destination);
    const t=Math.max(s.ac.currentTime+.02,s.zeit||0); q.start(t); s.zeit=t+ab.duration; s.quellen.push(q); q.onended=()=>{ s.quellen=s.quellen.filter(x=>x!==q); if(!s.quellen.length) s.letzte=Date.now(); };
    window.__mynaGespielt=(window.__mynaGespielt||0)+1; s.o.sprichtGerade&&s.o.sprichtGerade(true); }
  function leeren(s){ s.gehalten=[]; s.warte.forEach(clearTimeout); s.warte=[]; s.quellen.forEach(q=>{ try{ q.stop(); }catch(e){} }); s.quellen=[]; s.zeit=0; }
  function sperren(s,w){ s.blockiert=w; leeren(s); s.T&&s.T.abbrechen&&s.T.abbrechen(s.ws); notiz("myna",s.mitschrift||"",[w==="moderation"?"moderation":"wortfilter"]); const sp=/[\u0600-\u06FF]/.test(s.mitschrift)?"ar":(s.o.sprache==="en"?"en":"de"); const t=((C.sicher||{})[sp])||"Darüber reden wir lieber nicht.";
    try{ const n=+(LS.get("luno.ki.gefiltert")||0)+1; LS.set("luno.ki.gefiltert",String(n)); }catch(e){}
    s.o.banner&&s.o.banner("🐦 "+t); sag(s,t); ende("filter"); }

  function ende(grund,still){ const s=S; if(!s) return; S=null; s.offen=false; s.beendet=grund; clearInterval(s.uhr);
    try{ if(grund!=="sprache") window.Mikro&&Mikro.live(false); }catch(e){} mlog("ende",grund+(s.verbunden?" · "+Math.round((Date.now()-s.verbunden)/1000)+" s · gesendet "+s.vad.pakete:""));
    if(s.verbunden){ const jetzt=(Date.now()-s.verbunden)/1000; zeitPlus(Math.max(0,jetzt-s.gezaehlt)); s.gezaehlt=jetzt; } melden(s); window.__mynaLetzte={grund,sek:s.gezaehlt,ein:s.einSek,aus:s.ausSek,pakete:s.vad.pakete,still:s.vad.still};
    if(grund!=="filter") s.warte.forEach(clearTimeout); else leeren(s);
    try{ s.proc&&(s.proc.onaudioprocess=null,s.proc.disconnect()); }catch(e){} try{ s.mic&&s.mic.getTracks().forEach(t=>t.stop()); }catch(e){}
    try{ s.ws&&s.ws.readyState<2&&s.ws.close(); }catch(e){}
    const zu=()=>{ try{ s.ac&&s.ac.close(); }catch(e){} }; if(s.quellen.length&&grund!=="filter") setTimeout(zu,Math.max(0,(s.zeit-s.ac.currentTime)*1000)+200); else zu();
    if(!still){ s.o.sprichtGerade&&s.o.sprichtGerade(false); s.o.ende&&s.o.ende(grund); window.MynaWake&&MynaWake.resume(); } }
  function stop(g){ ende(g||"stop"); }

  window.MynaLive={ready,possible,start,stop,an,sprachenFrei,nameAn,lern,aktiv:()=>!!S,blockiert,sprachWunsch,_s:()=>S,limitMin,zeitHeute,restSek,limitErreicht,limitSatz,kindId,verlauf,meldungen,meldenEmail,anbieter:()=>window.__mynaAnbieter||null,_setzeZeit:sek=>LS.set("luno.ki.zeit."+profil(),JSON.stringify({tag:heute(),s:sek}))};

  /* ---------- «Myna» rufen: Spracherkennung des Geräts im Leerlauf ---------- */
  let W={cb:null,rec:null,pause:false,an:false};
  const SR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
  function hoeren(){ if(!W.an||W.pause||W.rec||!SR()||document.hidden) return; let r; try{ window.__mikroQuelle="ruf"; r=new (SR())(); }catch(e){ return; }
    r.lang=((window.I18N&&I18N.lang)==="en")?"en-US":"de-CH"; r.continuous=true; r.interimResults=true; r.maxAlternatives=3; W.rec=r;
    r.onresult=e=>{ for(let i=e.resultIndex||0;i<e.results.length;i++) for(let j=0;j<e.results[i].length;j++){ const t=(e.results[i][j].transcript||"").toLowerCase();
      if(/\b(myna|maina|meina|mina|maynah|mynah|ميناء|مينا)\b/.test(t)){ W.pause=true; try{ r.abort(); }catch(x){} W.rec=null; const cb=W.cb; cb&&setTimeout(cb,150); return; } } };
    r.onend=()=>{ if(W.rec===r) W.rec=null; if(W.an&&!W.pause) setTimeout(hoeren,(W.fehl||0)>2?9000:700); };
    r.onerror=e=>{ const f=(e&&e.error)||""; if(/not-allowed|service-not-allowed|service-unavailable|language-not-supported/.test(f)) W.an=false; else if(/failed|network|audio-capture/.test(f)) W.fehl=(W.fehl||0)+1; }; r.onstart=()=>{ W.fehl=0; };
    try{ r.start(); }catch(e){ W.rec=null; } }
  window.MynaWake={ start(cb){ W.cb=cb; W.an=true; W.pause=false; hoeren(); }, stop(){ W.an=false; try{ W.rec&&W.rec.abort(); }catch(e){} W.rec=null; },
    pause(){ W.pause=true; try{ W.rec&&W.rec.abort(); }catch(e){} W.rec=null; }, resume(){ if(!W.an) return; W.pause=false; setTimeout(hoeren,800); }, aktiv:()=>W.an&&!W.pause };
  document.addEventListener("visibilitychange",()=>{ if(document.hidden){ window.MynaWake.pause(); if(S) ende("hintergrund"); } else window.MynaWake.resume(); });
})();
