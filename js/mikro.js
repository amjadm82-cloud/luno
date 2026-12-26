/* MynaLingua 1.0.5 – Mikrofon-Wächter
   Ein einziger Ort, der dafür sorgt, dass das Zuhören klappt – für alle Knöpfe gleich (Sprechen, Myna, Wunsch, Startbild, «Myna» rufen).
   Vorher startete jeder Knopf die Spracherkennung für sich. Ging etwas schief, fiel der Knopf nach etwa 1 Sekunde still wieder ab.
   1. Immer nur EIN Zuhörer. Hört «Myna rufen» im Hintergrund mit, macht es sofort Platz, wenn das Kind einen Knopf drückt
      (zwei Zuhörer nahmen sich gegenseitig das Mikrofon weg).
   2. Ruhe fürs Mikrofon: Musik, Geräusche und Mynas Stimme schweigen, solange das Kind dran ist (Klang.ruhe, js/klang.js).
   3. Reisst das Zuhören gleich am Anfang ab, ohne dass das Kind etwas sagen konnte, wird einmal still neu gestartet.
   4. Nichts bricht mehr still ab: der Grund wird gemerkt (Mikro.panne()) und steht im Fehlerbericht der Eltern (Mikro.bericht()).
   Es werden weiterhin keine Aufnahmen und keine gesprochenen Texte gespeichert – im Protokoll stehen nur Zeit, Knopf und Grund.
   Mikro.vorn() · Mikro.hoertZu() · Mikro.fertig() (Kind tippt nochmal: jetzt auswerten) · Mikro.live(an) · Mikro.panne(ms) · Mikro.art(fehler)
   Mikro.merke(quelle, was, info) · Mikro.bericht() · window.__mikroQuelle = "sprechen" | "myna" | … (Name für das Protokoll, vor new SpeechRecognition()) */
(function(){
  const Echt=window.SpeechRecognition||window.webkitSpeechRecognition;
  const NATIV=!!(Echt&&Echt.__nativ);
  const LOG=[];
  const merke=(q,was,info)=>{ try{ LOG.push({t:Date.now(),q:String(q||""),was:String(was||""),info:info==null?"":(typeof info==="string"?info:JSON.stringify(info)).slice(0,240)}); if(LOG.length>90) LOG.splice(0,LOG.length-90); }catch(e){} };
  window.__mikroLog=merke;
  const K=()=>window.Klang;
  const aktiv=new Set(); let liveAn=false, nr=0, letzte=null;
  /* Wie viele Zuhörer sind «vorn» (das Kind ist dran)? Wer schon «Stopp»/«Abbruch» bekommen hat, zählt nicht mehr – Myna darf sofort antworten. */
  const vorn=()=>{ let n=liveAn?1:0; for(const x of aktiv) if(!x._hinten&&x._st==="an"&&!x._ab&&!x._gewollt) n++; return n; };
  const ruhe=(x,an)=>{ try{ const k=K(); k&&k.ruhe&&k.ruhe("sr"+x._nr,an,32000); }catch(e){} };
  const wach=()=>{ try{ let n=0; for(const x of aktiv) if(x._hinten&&x._st==="an"&&x._r) n++; const k=K(); k&&k.wach&&k.wach(n>0); }catch(e){} };
  /* vor dem Start der Spracherkennung des Geräts: Ton-Kanal ist wirklich angehalten (js/native.js wartet darauf) */
  window.__mikroStill=()=>{ try{ const k=K(); return k&&k.still?k.still():Promise.resolve(); }catch(e){ return Promise.resolve(); } };
  /* Fehler → Art der Meldung fürs Kind */
  const art=f=>{ f=String(f||""); return /not-allowed|service-not-allowed/.test(f)?"gesperrt":f==="audio-capture"?"keinmikro":f==="network"?"netz":/service-unavailable|language-not-supported/.test(f)?"dienst":"panne"; };
  const NEBEN=["audiostart","audioend","soundstart","soundend","speechstart","speechend","nomatch"];

  class MikroSR{
    constructor(){ this.lang="de-DE"; this.interimResults=false; this.maxAlternatives=1; this.continuous=false; this.grammars=null;
      this.onstart=this.onresult=this.onerror=this.onend=null; for(const n of NEBEN) this["on"+n]=null;
      this._h={}; this._r=null; this._st="aus"; this._nr=++nr; this._q=window.__mikroQuelle||""; window.__mikroQuelle=null; }
    addEventListener(n,f){ if(typeof f==="function") (this._h[n]=this._h[n]||[]).push(f); }
    removeEventListener(n,f){ const a=this._h[n]; if(a){ const i=a.indexOf(f); if(i>=0) a.splice(i,1); } }
    dispatchEvent(){ return true; }
    _los(n,e){ e=e||{}; try{ const f=this["on"+n]; if(typeof f==="function") f.call(this,e); }catch(x){ try{ console.warn("[Mikrofon]",n,x); }catch(y){} }
      for(const f of (this._h[n]||[]).slice()){ try{ f.call(this,e); }catch(x){} } }
    start(){ if(this._st==="an") throw new Error("Das Mikrofon hört schon zu.");
      this._hinten=!!this.continuous; this._gewollt=false; this._ab=false; this._hatText=false; this._versuch=0; this._gestartet=false; this._t0=Date.now();
      if(!this._q) this._q=this._hinten?"ruf":"knopf";
      if(this._hinten){ if(vorn()>0){ /* das Kind ist gerade dran: der Hintergrund-Zuhörer wartet */ this._st="an"; aktiv.add(this); setTimeout(()=>this._zu({error:"aborted",message:"belegt"}),0); return; } }
      else { for(const x of [...aktiv]) if(x!==this&&x._st==="an"){ if(!x._hinten) merke(x._q,"macht Platz für",this._q); x._platz(); }
        try{ window.__mynaStill&&window.__mynaStill(); }catch(e){}                                   /* Myna schweigt, sobald das Kind dran ist */
        ruhe(this,true); }
      this._st="an"; aktiv.add(this); if(!this._hinten) merke(this._q,"start",this.lang);
      clearTimeout(this._kappe); this._kappe=setTimeout(()=>{ if(this._st==="an"){ merke(this._q,"zu lange offen → zu"); this.abort(); } },this._hinten?75000:30000);
      this._an(true); }
    _an(erster){ let r; try{ r=this._r=new Echt(); }catch(e){ this._r=null; if(erster){ this._raus(); throw e; } return this._zu({error:"failed",message:String(e&&e.message||e)}); }
      try{ r.lang=this.lang; r.interimResults=this.interimResults; r.maxAlternatives=this.maxAlternatives; r.continuous=this.continuous; if(this.grammars) r.grammars=this.grammars; }catch(e){}
      const ich=this, tA=Date.now(); let fehler=null;
      r.onstart=e=>{ if(ich._r!==r) return; if(!ich._gestartet){ ich._gestartet=true; ich._los("start",e); } wach(); };
      for(const n of NEBEN) r["on"+n]=e=>{ if(ich._r===r) ich._los(n,e); };
      r.onresult=e=>{ if(ich._r!==r||ich._ab) return; try{ for(const x of e.results) for(const y of x) if(String((y&&y.transcript)||"").trim()) ich._hatText=true; }catch(x){} ich._los("result",e); };
      r.onerror=e=>{ if(ich._r!==r) return; fehler={error:String((e&&e.error)||"failed"),message:String((e&&e.message)||"")}; };
      r.onend=()=>{ if(ich._r!==r) return; ich._r=null; wach(); const dauer=Date.now()-tA, f=fehler;
        /* gleich am Anfang abgerissen, ohne dass das Kind etwas sagen konnte (und niemand hat «Stopp» gesagt) → einmal still neu starten */
        const frueh=!NATIV&&!ich._hinten&&!ich._gewollt&&!ich._ab&&!ich._hatText&&dauer<1500&&ich._versuch<1&&!(f&&/not-allowed|service-not-allowed|language-not-supported|network|audio-capture|bad-grammar/.test(f.error));
        if(frueh){ ich._versuch++; merke(ich._q,"gleich wieder aus → neuer Versuch",(f?f.error:"ohne Grund")+" · "+dauer+" ms");
          setTimeout(()=>{ if(ich._st!=="an") return; if(ich._ab||ich._gewollt) return ich._zu(null); ich._an(false); },320); return; }
        ich._zu(f&&!ich._ab&&!(ich._gewollt&&f.error==="aborted")?f:null); };
      try{ const p=r.start(); if(p&&typeof p.catch==="function") p.catch(()=>{}); }
      catch(e){ this._r=null; if(erster){ merke(this._q,"start nicht möglich",String(e&&e.message||e)); this._raus(); throw e; } this._zu({error:"failed",message:String(e&&e.message||e)}); } }
    _raus(){ this._st="aus"; aktiv.delete(this); clearTimeout(this._kappe); clearTimeout(this._wacht); if(!this._hinten) ruhe(this,false); wach(); }
    _zu(f){ if(this._st!=="an") return; const dauer=Date.now()-this._t0; this._raus();
      if(f&&f.error){ if(!this._hinten){ merke(this._q,"fehler",f.error+(f.message?" · "+f.message:"")+" · "+dauer+" ms"); if(f.error!=="no-speech"&&f.error!=="aborted") letzte={zeit:Date.now(),fehler:f.error,text:f.message||"",quelle:this._q,art:art(f.error)}; }
        else if(f.error!=="aborted"&&f.error!=="no-speech") merke(this._q,"fehler",f.error+(f.message?" · "+f.message:""));
        this._los("error",f); }
      else if(!this._hinten) merke(this._q,this._hatText?"gehört":this._ab?"abgebrochen":"nichts gehört",dauer+" ms");
      this._los("end",{}); }
    _wache(ms){ clearTimeout(this._wacht); const r=this._r; this._wacht=setTimeout(()=>{ if(this._st==="an"&&this._r===r){ this._r=null; this._zu(null); } },ms); }
    _platz(){ if(this._st!=="an") return; this._ab=true; const r=this._r; if(!r) return this._zu(null); try{ r.abort(); }catch(e){} this._wache(700); }
    stop(){ if(this._st!=="an") return; this._gewollt=true; if(!this._hinten) ruhe(this,false); const r=this._r; if(!r) return this._zu(null); try{ r.stop(); }catch(e){} this._wache(3200); }
    abort(){ if(this._st!=="an") return; this._ab=true; this._gewollt=true; if(!this._hinten) ruhe(this,false); const r=this._r; if(!r) return this._zu(null); try{ r.abort(); }catch(e){} this._wache(900); }
  }
  MikroSR.__mikro=true;
  if(Echt){ window.__EchtSR=Echt; window.SpeechRecognition=window.webkitSpeechRecognition=MikroSR; }

  const zeit=t=>{ const d=new Date(t), z=n=>String(n).padStart(2,"0"); return z(d.getHours())+":"+z(d.getMinutes())+":"+z(d.getSeconds()); };
  window.Mikro={ vorn, hoertZu:()=>vorn()>0, art, merke,
    /* Kind tippt den leuchtenden Knopf nochmal an: Zuhören beenden und auswerten, was bis jetzt gehört wurde */
    fertig(){ const a=[...aktiv].filter(x=>!x._hinten&&x._st==="an"); if(!a.length) return false; merke(a[a.length-1]._q,"nochmal getippt → fertig"); a[a.length-1].stop(); return true; },
    abbrechen(){ for(const x of [...aktiv]) if(!x._hinten&&x._st==="an") x.abort(); },
    /* freies Gespräch (js/myna-live.js) hält das Mikrofon selbst: alle anderen Zuhörer machen Platz, Ton-Kanal ruht */
    live(an){ an=!!an; if(an===liveAn) return; liveAn=an; merke("live",an?"an":"aus"); try{ const k=K(); k&&k.ruhe&&k.ruhe("live",an,9.5*60e3); }catch(e){} if(an) for(const x of [...aktiv]) if(x._st==="an") x._platz(); },
    /* letzter echter Fehlgrund (nicht «nichts gehört») aus den letzten ms Millisekunden – für eine freundliche Meldung statt stillem Abbruch */
    panne(ms){ return letzte&&Date.now()-letzte.zeit<=(ms||3000)?Object.assign({},letzte):null; },
    vergiss(){ letzte=null; },
    log:()=>LOG.slice(),
    bericht(){ const sr=Echt?(NATIV?"Gerät (App)":"Browser"):"keine", ac=(()=>{ try{ const c=window.__mynaCtxDa&&window.__mynaCtxDa(); return c?c.state:"–"; }catch(e){ return "?"; } })();
      return "Mikrofon ("+LOG.length+") · Spracherkennung: "+sr+" · Ton-Kanal: "+ac+" · online: "+(navigator.onLine!==false?"ja":"nein")+"\n"+LOG.map(e=>zeit(e.t)+" · "+e.q+" · "+e.was+(e.info?" · "+e.info:"")).join("\n"); },
    _aktiv:()=>[...aktiv].map(x=>({q:x._q,hinten:x._hinten,st:x._st})) };
})();
