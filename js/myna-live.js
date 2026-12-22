/* MynaLingua – Myna spricht frei (Google Gemini Live) · nur wenn die Eltern es einschalten
   Ablauf: Ticket beim Myna-Vermittler holen (Schlüssel liegt nur dort) → WebSocket direkt zu Google → Mikrofon 16 kHz rein,
   Mynas Stimme 24 kHz raus. Jede Antwort läuft mit kurzer Verzögerung (config/myna-ki.json → verzoegerungMs), damit der
   eigene Wortfilter die Mitschrift prüfen kann, BEVOR das Kind sie hört. Treffer → Ton aus, sicherer Satz, Gespräch zu Ende.
   Nichts wird gespeichert (keine Aufnahmen, keine Texte). Ohne Internet / ohne Elternschalter: feste Sätze wie bisher (js/gespraech.js).
   Eltern-Schalter (localStorage): luno.ki.an="1" freies Gespräch · luno.ki.sprachen="1" andere Sprachen · luno.ki.name="1" Myna hört auf ihren Namen
   MynaLive.ready() · MynaLive.possible() · MynaLive.start({sprache, aktion(typ,wert), banner(t), ende()}) · MynaLive.stop() · MynaLive.lern()
   MynaWake.start(cb) / MynaWake.stop() – hört im Leerlauf auf «Myna» (Spracherkennung des Geräts, nichts wird gesendet). */
(function(){
  const LS={get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }};
  const native=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  let C=null; const ready=async()=>{ if(C) return C; try{ C=await fetch("config/myna-ki.json",{cache:"no-cache"}).then(r=>r.json()); }catch(e){ C={}; } if(window.__mynaKi) C=Object.assign({},C,window.__mynaKi); return C; };
  const an=()=>LS.get("luno.ki.an")==="1", sprachenFrei=()=>LS.get("luno.ki.sprachen")==="1", nameAn=()=>LS.get("luno.ki.name")==="1";
  const lern=()=>{ const l=LS.get("luno.ki.lern"); return sprachenFrei()&&l&&l!=="de"?l:null; };
  const possible=()=>!!(C&&C.vermittler&&an()&&navigator.onLine!==false&&(!native()||C.inApp!==false)&&window.WebSocket&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);

  /* ---------- eigener Wort-/Themenfilter ---------- */
  const norm=t=>(" "+String(t||"").toLowerCase().replace(/[.,!?;:«»"“”„()\-–]/g," ").replace(/\s+/g," ")+" ");
  function blockiert(text,spr){ const f=(C&&C.filter)||{}, t=norm(text), arab=/[\u0600-\u06FF]/.test(text);
    const listen=[f.de||[]]; if(spr==="en"||lern()==="en"||/\b(the|you|and|is)\b/i.test(text)) listen.push(f.en||[]); if(arab) listen.push(f.ar||[]);
    for(const l of listen) for(const w of l){ if(arab&&/[\u0600-\u06FF]/.test(w)){ if(t.includes(w)) return w; } else if(t.includes(" "+w+" ")) return w; } return null; }
  function sprachWunsch(text){ const s=(C&&C.sprachen)||{}, t=norm(text); for(const k in s) if(s[k].some(w=>t.includes(" "+w+" ")||(/[\u0600-\u06FF]/.test(w)&&t.includes(w)))) return k; return null; }

  /* ---------- Sitzung ---------- */
  let S=null;
  function b64(buf){ let s=""; const a=new Uint8Array(buf); for(let i=0;i<a.length;i+=0x8000) s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000)); return btoa(s); }
  function unb64(s){ const b=atob(s), a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a.buffer; }
  function down16(f32,rate){ const r=rate/16000, n=Math.floor(f32.length/r), o=new Int16Array(n); for(let i=0;i<n;i++){ const a=Math.floor(i*r), e=Math.min(f32.length,Math.floor((i+1)*r)); let s=0; for(let j=a;j<e;j++) s+=f32[j]; const v=Math.max(-1,Math.min(1,s/Math.max(1,e-a))); o[i]=v<0?v*0x8000:v*0x7FFF; } return o.buffer; }

  async function ticket(o){ const r=await fetch(C.vermittler.replace(/\/$/,"")+"/ticket",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sprache:o.sprache||"de",lern:lern(),frei:sprachenFrei()})}); if(!r.ok) throw new Error("vermittler "+r.status); const j=await r.json(); if(!j.ticket) throw new Error("kein ticket"); if(native()&&j.stufe!=="bezahlt") throw new Error("nur bezahlte Stufe in der App"); return j; }

  async function start(o){ await ready(); if(!possible()) return false; if(S) stop("neu"); window.MynaWake&&MynaWake.pause();
    const s=S={o,offen:true,mitschrift:"",kindText:"",quellen:[],warte:[],zeit:0,letzte:Date.now(),blockiert:null,beendet:null};
    let t; try{ t=await ticket(o); }catch(e){ S=null; console.warn("MynaLive",e); return false; } if(S!==s) return false;
    s.ac=new (window.AudioContext||window.webkitAudioContext)(); try{ await s.ac.resume(); }catch(e){}
    try{ s.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}); }catch(e){ ende("mikrofon"); return false; }
    const url="wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token="+encodeURIComponent(t.ticket);
    const ws=s.ws=new (window.__MynaWS||WebSocket)(url);
    const bereit=new Promise((res,rej)=>{ s.bereit=res; ws.onerror=()=>rej(new Error("ws")); setTimeout(()=>rej(new Error("timeout")),9000); });
    ws.onopen=()=>{ ws.send(JSON.stringify({setup:{model:"models/"+t.modell}})); };
    ws.onmessage=async ev=>{ let d=ev.data; if(typeof d!=="string") d=d.text?await d.text():new TextDecoder().decode(d); let m; try{ m=JSON.parse(d); }catch(e){ return; } nachricht(s,m); };
    ws.onclose=()=>{ if(S===s) ende(s.blockiert?"filter":"verbindung"); };
    try{ await bereit; }catch(e){ ende("verbindung"); return false; } if(S!==s) return false;
    // Mikrofon → 16 kHz PCM
    const src=s.ac.createMediaStreamSource(s.mic), pr=s.proc=s.ac.createScriptProcessor(4096,1,1), still=s.ac.createGain(); still.gain.value=0;
    pr.onaudioprocess=e=>{ if(!s.offen||ws.readyState!==1) return; if(s.quellen.length) return; /* während Myna spricht: Echo vermeiden */
      ws.send(JSON.stringify({realtimeInput:{audio:{data:b64(down16(e.inputBuffer.getChannelData(0),s.ac.sampleRate)),mimeType:"audio/pcm;rate=16000"}}})); };
    src.connect(pr); pr.connect(still); still.connect(s.ac.destination);
    // Begrüssung: «Was willst du?»
    const g=o.gruss||(o.sprache==="en"?"What do you want?":o.sprache==="ar"?"ماذا تريد؟":"Was willst du?");
    ws.send(JSON.stringify({clientContent:{turns:[{role:"user",parts:[{text:"(Das Kind hat dich gerufen. Sag genau: «"+g+"» und warte, was das Kind sagt.)"}]}],turnComplete:true}}));
    s.uhr=setInterval(()=>{ if(S!==s) return clearInterval(s.uhr); const max=(C.maxMinuten||8)*60e3, ruhe=(C.stilleSekunden||25)*1e3;
      if(Date.now()-s.start>max) return tschuess(s); if(!s.quellen.length&&!s.warte.length&&Date.now()-s.letzte>ruhe) tschuess(s); },1000);
    s.start=Date.now(); o.banner&&o.banner("🐦 "+g); return true; }

  function tschuess(s){ if(S!==s) return; const t=s.o.sprache==="en"?"Bye! Call me anytime: just say Myna!":s.o.sprache==="ar"?"إلى اللقاء!":"Tschüss! Ruf mich, wenn du willst: sag einfach Myna!"; s.o.banner&&s.o.banner("🐦 "+t); s.o.sagen&&s.o.sagen(t); ende("zeit"); }

  function nachricht(s,m){ if(S!==s) return;
    if(m.setupComplete){ s.bereit&&s.bereit(); return; }
    const c=m.serverContent;
    if(c){ if(c.inputTranscription&&c.inputTranscription.text){ s.kindText+=c.inputTranscription.text; s.letzte=Date.now(); }
      if(c.outputTranscription&&c.outputTranscription.text){ s.mitschrift+=c.outputTranscription.text; const w=blockiert(s.mitschrift,s.o.sprache); if(w){ sperren(s,w); return; } s.o.banner&&s.o.banner("🐦 "+s.mitschrift.trim().slice(-160)); }
      if(c.interrupted){ leeren(s); }
      const parts=(c.modelTurn&&c.modelTurn.parts)||[]; for(const p of parts) if(p.inlineData&&p.inlineData.data) puffer(s,p.inlineData.data);
      if(c.turnComplete){ s.letzte=Date.now(); s.mitschrift=""; const k=s.kindText; s.kindText="";
        const l=k&&sprachWunsch(k); if(l&&/(will|möchte|lernen|lern|want|learn|أريد|تعلم)/i.test(k)) waehlen(s,l,false); } }
    if(m.toolCall&&m.toolCall.functionCalls){ const res=[]; for(const f of m.toolCall.functionCalls){ res.push({id:f.id,name:f.name,response:werkzeug(s,f.name,f.args||{})}); } try{ s.ws.send(JSON.stringify({toolResponse:{functionResponses:res}})); }catch(e){} }
    if(m.goAway) setTimeout(()=>{ if(S===s) tschuess(s); },500); }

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
    setTimeout(()=>{ if(S!==s) return; const o=s.o; ende("sprache",true); start(Object.assign({},o,{gruss:o.sprache==="en"?"Let's go!":"Los geht's!"})); },ausModell?2600:600);
    return {ok:true}; }

  // Wiedergabe mit Verzögerung: der Filter prüft die Mitschrift, bevor das Kind etwas hört
  function puffer(s,data){ if(s.blockiert) return; const buf=unb64(data), i16=new Int16Array(buf), ab=s.ac.createBuffer(1,i16.length,24000), ch=ab.getChannelData(0);
    for(let i=0;i<i16.length;i++) ch[i]=i16[i]/0x8000; const id=setTimeout(()=>{ s.warte=s.warte.filter(x=>x!==id); spielen(s,ab); },C.verzoegerungMs||600); s.warte.push(id); }
  function spielen(s,ab){ if(S!==s||s.blockiert) return; const q=s.ac.createBufferSource(); q.buffer=ab; const g=s.ac.createGain(); g.gain.value=(window.__mynaVol!=null?window.__mynaVol:1); q.connect(g); g.connect(s.ac.destination);
    const t=Math.max(s.ac.currentTime+.02,s.zeit||0); q.start(t); s.zeit=t+ab.duration; s.quellen.push(q); q.onended=()=>{ s.quellen=s.quellen.filter(x=>x!==q); if(!s.quellen.length) s.letzte=Date.now(); };
    s.o.sprichtGerade&&s.o.sprichtGerade(true); }
  function leeren(s){ s.warte.forEach(clearTimeout); s.warte=[]; s.quellen.forEach(q=>{ try{ q.stop(); }catch(e){} }); s.quellen=[]; s.zeit=0; }
  function sperren(s,w){ s.blockiert=w; leeren(s); const sp=/[\u0600-\u06FF]/.test(s.mitschrift)?"ar":(s.o.sprache==="en"?"en":"de"); const t=((C.sicher||{})[sp])||"Darüber reden wir lieber nicht.";
    try{ const n=+(LS.get("luno.ki.gefiltert")||0)+1; LS.set("luno.ki.gefiltert",String(n)); }catch(e){}
    s.o.banner&&s.o.banner("🐦 "+t); s.o.sagen&&s.o.sagen(t); ende("filter"); }

  function ende(grund,still){ const s=S; if(!s) return; S=null; s.offen=false; s.beendet=grund; clearInterval(s.uhr);
    if(grund!=="filter") s.warte.forEach(clearTimeout); else leeren(s);
    try{ s.proc&&(s.proc.onaudioprocess=null,s.proc.disconnect()); }catch(e){} try{ s.mic&&s.mic.getTracks().forEach(t=>t.stop()); }catch(e){}
    try{ s.ws&&s.ws.readyState<2&&s.ws.close(); }catch(e){}
    const zu=()=>{ try{ s.ac&&s.ac.close(); }catch(e){} }; if(s.quellen.length&&grund!=="filter") setTimeout(zu,Math.max(0,(s.zeit-s.ac.currentTime)*1000)+200); else zu();
    if(!still){ s.o.sprichtGerade&&s.o.sprichtGerade(false); s.o.ende&&s.o.ende(grund); window.MynaWake&&MynaWake.resume(); } }
  function stop(g){ ende(g||"stop"); }

  window.MynaLive={ready,possible,start,stop,an,sprachenFrei,nameAn,lern,aktiv:()=>!!S,blockiert,sprachWunsch,_s:()=>S};

  /* ---------- «Myna» rufen: Spracherkennung des Geräts im Leerlauf ---------- */
  let W={cb:null,rec:null,pause:false,an:false};
  const SR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
  function hoeren(){ if(!W.an||W.pause||W.rec||!SR()||document.hidden) return; let r; try{ r=new (SR())(); }catch(e){ return; }
    r.lang=((window.I18N&&I18N.lang)==="en")?"en-US":"de-CH"; r.continuous=true; r.interimResults=true; r.maxAlternatives=3; W.rec=r;
    r.onresult=e=>{ for(let i=e.resultIndex||0;i<e.results.length;i++) for(let j=0;j<e.results[i].length;j++){ const t=(e.results[i][j].transcript||"").toLowerCase();
      if(/\b(myna|maina|meina|mina|maynah|mynah|ميناء|مينا)\b/.test(t)){ W.pause=true; try{ r.abort(); }catch(x){} W.rec=null; const cb=W.cb; cb&&setTimeout(cb,150); return; } } };
    r.onend=()=>{ if(W.rec===r) W.rec=null; if(W.an&&!W.pause) setTimeout(hoeren,700); }; r.onerror=e=>{ if(e&&(e.error==="not-allowed"||e.error==="service-not-allowed")) W.an=false; };
    try{ r.start(); }catch(e){ W.rec=null; } }
  window.MynaWake={ start(cb){ W.cb=cb; W.an=true; W.pause=false; hoeren(); }, stop(){ W.an=false; try{ W.rec&&W.rec.abort(); }catch(e){} W.rec=null; },
    pause(){ W.pause=true; try{ W.rec&&W.rec.abort(); }catch(e){} W.rec=null; }, resume(){ if(!W.an) return; W.pause=false; setTimeout(hoeren,800); }, aktiv:()=>W.an&&!W.pause };
  document.addEventListener("visibilitychange",()=>{ if(document.hidden){ window.MynaWake.pause(); if(S) ende("hintergrund"); } else window.MynaWake.resume(); });
})();
