/* MynaLingua – Brücke zu den Geräte-Funktionen der App (iOS/Android, Capacitor)
   Spracherkennung und Sprachausgabe laufen über das Betriebssystem. Es werden keine Aufnahmen gespeichert. */
(function(){
  const CAP=window.Capacitor; if(!(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform())) return;
  const P=n=>CAP.Plugins&&CAP.Plugins[n];
  document.documentElement.classList.add("native","native-"+CAP.getPlatform());
  /* Spracherkennung: gleiche Schnittstelle wie Web Speech API, damit alle Spiele unverändert funktionieren.
     1.0.5 – robust gemacht (vorher fiel der Sprechen-Knopf auf manchen Geräten nach etwa 1 Sekunde still wieder ab):
     • Das Gerät erlaubt nur EINE Sitzung. Nach «Stopp» braucht es bis zu 2 s, bis die nächste starten darf – ein Start in dieser Zeit
       wurde mit «already running» abgelehnt. Jetzt wird gewartet, bis das Gerät «bereit» meldet; ist es doch belegt: beenden, neu starten.
     • «Direkt auf dem Gerät» zuerst (Datenschutz). Kann das Gerät die Sprache nicht ohne Internet erkennen, wurde der Start sofort
       abgelehnt – jetzt nimmt die App dann die normale Spracherkennung des Geräts (Apple bzw. Google), wie in der Datenschutzerklärung
       beschrieben («wenn möglich direkt auf dem Gerät»). Schalter: window.MYNA_SR_NUR_GERAET=true lässt nur «auf dem Gerät» zu.
     • Zwischenergebnisse: ein richtig gesagtes Wort zählt sofort; eine Sprechpause von 1,3 s beendet das Zuhören (das Gerät selbst
       merkt das Ende oft nicht). Auf iPhone/iPad immer die bewährte Erkennung (SFSpeechRecognizer) statt der neuen von iOS 26,
       die auf manchen Geräten startet und gleich wieder stoppt.
     • Reisst eine Sitzung gleich am Anfang ab, wird bis zu zweimal still neu gestartet. Jeder Grund steht im Eltern-Fehlerbericht. */
  const SRP=P("SpeechRecognition");
  if(SRP){
    const merke=(was,info)=>{ try{ window.__mikroLog&&window.__mikroLog("gerät",was,info); }catch(e){} };
    const warte=ms=>new Promise(r=>setTimeout(r,ms));
    const art=t=>{ t=String(t||"");
      if(/permission|denied|not.?allowed|not authorized|INSUFFICIENT/i.test(t)) return "erlaubnis";
      if(/already running|RECOGNIZER_BUSY|busy/i.test(t)) return "belegt";
      if(/on-?device|ON_DEVICE|model download|MODEL_DOWNLOAD|UNSUPPORTED_LOCALE|not available for language/i.test(t)) return "geraet";
      if(/No speech|ASSISTANTERRORDOMAIN.?(1110|203|216)\b|NO_MATCH|SPEECH_TIMEOUT|No match|LSRERRORDOMAIN.?301\b|stopped before|force stopped|cancel/i.test(t)) return "stille";
      if(/network|\bSERVER|offline|internet/i.test(t)) return "netz";
      if(/audio session|audio engine|AUDIO_SESSION|AUDIO_ENGINE|Audio recording|\bAUDIO\b|already in use/i.test(t)) return "ton";
      if(/unavailable|not available|not supported|Unsupported|disabled|Dictation|Siri|UNIMPLEMENTED|not implemented/i.test(t)) return "dienst";
      return "unbekannt"; };
    const FEHLER={erlaubnis:"not-allowed",belegt:"failed",geraet:"service-unavailable",stille:"no-speech",netz:"network",ton:"failed",dienst:"service-unavailable",unbekannt:"failed"};
    let lauf=null, frei=Promise.resolve(), freiJetzt=null, teilOk=true, horcht=false, maxSid=-1; const ohneGeraet=new Set();   /* Sprachen, die dieses Gerät nicht «auf dem Gerät» erkennen kann */
    const freigeben=x=>{ if(x&&lauf!==x) return; lauf=null; const f=freiJetzt; freiJetzt=null; f&&f(); };
    function horchen(){ if(horcht) return; horcht=true;
      try{ if(typeof SRP.addListener!=="function") throw new Error("kein addListener");
        SRP.addListener("partialResults",e=>{ try{ lauf&&lauf._teil(e||{}); }catch(x){} });
        SRP.addListener("listeningState",e=>{ try{ e=e||{}; const l=lauf; l&&l._zustand(e); if(typeof e.sessionId==="number"&&e.sessionId>maxSid) maxSid=e.sessionId; }catch(x){} });
        SRP.addListener("error",e=>{ try{ lauf&&lauf._geraetFehler(e||{}); }catch(x){} });
      }catch(e){ teilOk=false; merke("ohne Zwischenergebnisse",String(e&&e.message||e)); } }
    class NativeSR{ constructor(){ this.lang="de-DE"; this.interimResults=false; this.maxAlternatives=1; this.continuous=false; this._on=false; }
      _los(n,e){ try{ this["on"+n]&&this["on"+n](e||{}); }catch(x){} }
      _ergebnis(fertig){ const alts=this._text.map(t=>({transcript:t,confidence:1})); if(!alts.length) return; alts.isFinal=!!fertig; this._los("result",{results:[alts],resultIndex:0}); }
      _ende(err,msg){ if(this._zu) return; this._zu=true; clearInterval(this._uhr); this._on=false; if(err) this._los("error",{error:err,message:String(msg||"").slice(0,160)}); this._los("end"); }
      async start(){ if(this._on) return; this._on=true; this._zu=false; this._ab=false; this._gewollt=false; this._text=[]; this._neu=0; this._gestartet=false; this._ohneGeraet=false; this._fertig=null;
        try{ let pm=await SRP.checkPermissions(); if(pm.speechRecognition!=="granted"&&!this._ab) pm=await SRP.requestPermissions();
          if(this._ab) return this._ende();
          if(pm.speechRecognition!=="granted"){ merke("keine Erlaubnis",pm.speechRecognition); return this._ende("not-allowed","Erlaubnis: "+pm.speechRecognition); }
          horchen(); await this._sitzung();
        }catch(e){ merke("unerwartet",String(e&&e.message||e)); if(lauf===this) freigeben(this); this._ende("failed",String(e&&e.message||e)); } }
      /* eine Sitzung des Geräts, bei Bedarf mit stillem Neustart */
      async _sitzung(){ let belegt=0, ton=0;
        for(;;){
          if(this._ab||this._zu) return this._ende();
          if(lauf&&lauf!==this) lauf.abort();                                          /* nur ein Zuhörer */
          if(lauf||freiJetzt) await Promise.race([frei,warte(2700)]);                 /* das Gerät muss mit der vorigen Sitzung fertig sein */
          if(lauf&&lauf!==this){ merke("vorige Sitzung hängt → beenden"); try{ await SRP.forceStop(); }catch(e){} freigeben(); await warte(300); }
          if(this._ab||this._zu) return this._ende();
          try{ if(window.__mikroStill) await Promise.race([window.__mikroStill(),warte(300)]); }catch(e){}   /* Ton-Kanal ruht wirklich */
          const geraet=window.MYNA_SR_NUR_GERAET===true||(!this._ohneGeraet&&!ohneGeraet.has(this.lang)), teil=teilOk;
          lauf=this; frei=new Promise(r=>{ freiJetzt=r; }); this._sidVor=maxSid; this._evt=false; this._gf=null; this._text=[]; this._letzt=""; this._tText=0; this._t0=Date.now(); this._tLauf=0; this._teilModus=teil;
          let nativZu=null; const nativZuP=new Promise(r=>{ nativZu=r; }); this._nativZuJetzt=(code,grund)=>nativZu({code,grund});
          const opt={language:this.lang,maxResults:Math.max(3,this.maxAlternatives||1),partialResults:teil,popup:false,useOnDeviceRecognition:geraet,preferLegacyRecognizer:true};
          if(window.__srHint) opt.contextualStrings=[String(window.__srHint)]; if(this.continuous) opt.muteRecognizerBeep=true;
          if(!teil&&!this._gestartet){ this._gestartet=true; this._los("start"); }
          let res=null, fehl=null; try{ res=await SRP.start(opt); }catch(e){ fehl=String((e&&(e.message||e.errorMessage))||e||"unbekannt"); }
          let dauer=Date.now()-this._t0, a=null;
          if(fehl==null&&teil){                                                         /* läuft – Ergebnisse kommen als Ereignisse */
            this._tLauf=Date.now(); if(!this._gestartet){ this._gestartet=true; this._los("start"); }
            const aus=await this._hoeren(); dauer=aus.dauer;
            if(aus.grund!=="geraet"){ try{ const p=SRP.stop(); p&&p.catch&&p.catch(()=>{}); }catch(e){} const ich=this; setTimeout(()=>freigeben(ich),2600); }
            if(this._ab) return this._ende();
            if(aus.grund==="ohne-ereignisse"){ teilOk=false; merke("Zwischenergebnisse kommen nicht an → nur Endergebnis"); await Promise.race([frei,warte(2300)]); continue; }
            if(!this._text.length&&aus.grund!=="geraet") await Promise.race([nativZuP,warte(1600)]);   /* spätes Endergebnis nach «Stopp» abwarten */
            if(this._ab) return this._ende();
            if(this._text.length){ if(!geraet&&!ohneGeraet.has(this.lang)){ ohneGeraet.add(this.lang); merke("normale Spracherkennung des Geräts bleibt an",this.lang); } merke("gehört",aus.grund+" · "+dauer+" ms"); this._ergebnis(true); return this._ende(); }
            if(aus.grund==="stopp") return this._ende();
            if(aus.grund==="stille"||aus.grund==="max") return this._ende("no-speech");
            fehl=((this._gf?this._gf.code+" "+this._gf.message:"")+" "+(aus.code||"")).trim(); a=fehl?art(fehl):(aus.grundGeraet==="silence"?"stille":"unbekannt"); if(aus.grundGeraet==="silence"&&a==="unbekannt") a="stille";
          } else if(fehl==null){                                                        /* nur Endergebnis: start() kommt mit dem Ergebnis zurück */
            freigeben(this); const m=((res&&res.matches)||[]).map(x=>String(x==null?"":x).trim()).filter(Boolean); if(this._ab) return this._ende();
            if(m.length){ this._text=m; merke("gehört","Endergebnis · "+dauer+" ms"); this._ergebnis(true); return this._ende(); } return this._ende("no-speech");
          } else {                                                                      /* Start abgelehnt oder (nur Endergebnis) Sitzung mit Fehler beendet */
            a=art(fehl); const ich=this; if(/stopped before|force stopped/i.test(fehl)) setTimeout(()=>freigeben(ich),2100); else freigeben(this);
            if(this._gewollt&&!this._ab&&SRP.getLastPartialResult){ try{ const lp=await SRP.getLastPartialResult(); const m=((lp&&lp.matches)||(lp&&lp.text?[lp.text]:[])).map(x=>String(x||"").trim()).filter(Boolean); if(m.length){ this._text=m; this._ergebnis(true); return this._ende(); } }catch(e){} }
          }
          if(this._ab) return this._ende();
          merke("Sitzung ohne Ergebnis beendet",{art:a,grund:String(fehl||"").slice(0,110),ms:dauer,aufGeraet:geraet,versuch:this._neu});
          if(a==="erlaubnis") return this._ende("not-allowed",fehl);
          if(a==="stille"||(a==="unbekannt"&&dauer>=1800)) return this._ende(this._gewollt?null:"no-speech");
          if(a==="belegt"&&belegt<2){ belegt++; try{ await SRP.forceStop(); }catch(e){ try{ await SRP.stop(); }catch(x){} } await warte(400+belegt*350); continue; }
          if(a==="geraet"&&geraet&&window.MYNA_SR_NUR_GERAET!==true){ ohneGeraet.add(this.lang); merke("nicht direkt auf dem Gerät möglich → normale Spracherkennung des Geräts",this.lang); continue; }
          if(a==="ton"&&ton<1){ ton++; await warte(550); continue; }
          if(a==="netz"&&!geraet) return this._ende("network",fehl);
          if((a==="unbekannt"||a==="netz"||a==="ton")&&this._neu<2&&!this._gewollt){ this._neu++;
            if(this._neu===2){ if(!geraet||window.MYNA_SR_NUR_GERAET===true) return this._ende(FEHLER[a]||"failed",fehl); this._ohneGeraet=true; merke("zweiter Abriss → Versuch mit der normalen Spracherkennung des Geräts"); }
            await warte(420); continue; }
          return this._ende(FEHLER[a]||"failed",fehl);
        } }
      /* wartet, bis das Zuhören vorbei ist: Sprechpause, Stille, Stopp, Abbruch oder das Gerät hört von selbst auf */
      _hoeren(){ return new Promise(res=>{ const ich=this; let zu=false;
          const ende=(grund,extra)=>{ if(zu) return; zu=true; clearInterval(ich._uhr); ich._fertig=null; ich._nativZu=null; res(Object.assign({grund,dauer:Date.now()-ich._t0},extra||{})); };
          ich._fertig=g=>ende(g); ich._nativZu=(code,g)=>ende("geraet",{code,grundGeraet:g});
          const PAUSE=ich.continuous?0:1300, STILLE=ich.continuous?0:7000, MAX=ich.continuous?50000:15000;
          ich._uhr=setInterval(()=>{ const t=Date.now(), d=t-ich._t0;
            if(!ich._evt&&t-ich._tLauf>1500) return ende("ohne-ereignisse");                 /* das Gerät meldet nichts: Ereignisse kommen nicht an */
            if(PAUSE&&ich._text.length&&t-ich._tText>PAUSE) return ende("pause");
            if(STILLE&&!ich._text.length&&d>STILLE) return ende("stille");
            if(d>MAX) return ende("max"); },120); }); }
      _teil(e){ if(this._zu||this._ab) return; this._evt=true; const m=(Array.isArray(e.matches)?e.matches:[]).map(x=>String(x==null?"":x).trim()).filter(Boolean); if(!m.length) return;
        const k=m.join("|"); if(k!==this._letzt){ this._letzt=k; this._tText=Date.now(); } this._text=m; if(this._fertig&&(this.interimResults||this.continuous)) this._ergebnis(false); }
      _zustand(e){ if(typeof e.sessionId==="number"&&e.sessionId<=this._sidVor) return; this._evt=true;
        if(e.state==="stopped"||e.status==="stopped"){ const f=this._nativZu, g=this._nativZuJetzt; freigeben(this); g&&g(e.errorCode||"",e.reason||""); f&&f(e.errorCode||"",e.reason||""); } }
      _geraetFehler(e){ if(typeof e.sessionId==="number"&&e.sessionId<=this._sidVor) return; this._evt=true; this._gf={code:String(e.code||""),message:String(e.message||"")}; }
      /* Kind tippt nochmal: jetzt auswerten, was bis hier gehört wurde */
      stop(){ if(!this._on||this._zu) return; this._gewollt=true; if(this._fertig) this._fertig("stopp"); else if(lauf===this&&this._teilModus===false){ try{ const p=SRP.stop(); p&&p.catch&&p.catch(()=>{}); }catch(e){} } else this._ab=true; }
      abort(){ if(!this._on||this._zu) return; this._ab=true; this._gewollt=true; if(this._fertig) this._fertig("ab"); else if(lauf===this){ try{ const p=SRP.stop(); p&&p.catch&&p.catch(()=>{}); }catch(e){} const ich=this; setTimeout(()=>freigeben(ich),2600); } this._ende(); } }
    NativeSR.__nativ=true;
    window.SpeechRecognition=window.webkitSpeechRecognition=NativeSR; }
  /* Sprachausgabe: Gerätestimme über das Betriebssystem (Android-WebView hat oft keine eigene) */
  const TTS=P("TextToSpeech");
  if(TTS){ let gen=0; const synth={ speaking:false, pending:false, paused:false, onvoiceschanged:null, getVoices(){ return []; },
      speak(u){ const g=++gen; synth.speaking=true; try{ u.onstart&&u.onstart({}); }catch(e){}
        TTS.speak({text:String(u.text||""),lang:u.lang||"de-DE",rate:u.rate||1,pitch:u.pitch||1,volume:(u.volume!=null?u.volume:1),category:"playback"}).catch(()=>{}).then(()=>{ if(g!==gen) return; synth.speaking=false; try{ u.onend&&u.onend({}); }catch(e){} }); },
      cancel(){ gen++; synth.speaking=false; TTS.stop().catch(()=>{}); }, pause(){}, resume(){} };
    try{ Object.defineProperty(window,"speechSynthesis",{value:synth,configurable:true}); }catch(e){ window.speechSynthesis=synth; } }
  /* App im Hintergrund: Ton aus */
  const App=P("App"); if(App) App.addListener("appStateChange",s=>{ if(!s.isActive){ try{ window.speechSynthesis.cancel(); }catch(e){} } });
})();
if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&!window.SpeechSynthesisUtterance){ window.SpeechSynthesisUtterance=function(t){ this.text=t; this.lang="de-DE"; this.rate=1; this.pitch=1; }; }
