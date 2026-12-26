/* MynaLingua 1.0.4 – Musik und Geräusche (alles selbst erzeugt, keine fremden Lieder oder Aufnahmen, läuft offline)
   • Musik: eigene kurze, fröhliche Melodien pro Ort – Start, Block-Welt (Tag), Bauzeit, Sternen-Nacht, Läden, Rennen/Lauf, Mini-Spiele.
     Ruhig im Hintergrund, wechselt automatisch mit dem Ort. Jede zweite Runde pausiert die Melodie (nur Begleitung) – so nervt sie nicht.
   • Vorrang für Sprache: Spricht Myna, wird die Musik leise.
   • Ruhe fürs Mikrofon (1.0.5): Solange das Kind dran ist (Sprechen-Knopf, Myna-Knopf, Wunsch, freies Gespräch), ist der ganze
     Ton-Kanal angehalten – keine Musik, keine Geräusche, nichts läuft im Hintergrund weiter. In 1.0.4 wurde die Musik nur leise
     gedreht, der Ton-Kanal lief weiter (Schritte, Geräusche) – auf iPad/iPhone teilen sich Wiedergabe und Mikrofon aber eine
     Ton-Sitzung, das Zuhören konnte dadurch sofort wieder abbrechen. Klang.ruhe(name, an, maxMs) · Klang.ruhig() · Klang.still()
   • Geräusche: Hüpfen, Landen, Schritte, Einsammeln, Kaufen, Jubel, Fanfare, freundliches Hunde-Wuff, Boing, Geschenk.
   • Eltern: Musik und Geräusche getrennt an/aus und in der Lautstärke (luno.musik.an, luno.vol.musik, luno.fx.an, luno.vol.fx).
   Klang.fx(name) · Klang.musik(name|null) · Klang.duck(an) · Klang.wach(an) («Myna» rufen hört mit: Musik leise) · Klang.neu() (Einstellungen neu lesen) */
(function(){
  const LS=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } };
  const volM=()=>LS("luno.musik.an","1")==="0"?0:Math.max(0,Math.min(1,+LS("luno.vol.musik",.5))), volF=()=>LS("luno.fx.an","1")==="0"?0:Math.max(0,Math.min(1,+LS("luno.vol.fx",.8)));
  let ctx=null, mg=null, noiseBuf=null, lied=null, wunsch=null, schritt=0, naechste=0, runde=0, timer=null, duckAn=false, wachAn=false, leiseBis=0, sichtbar=true;
  /* ---- Ruhe fürs Mikrofon: wer zuhört, hält den Ton-Kanal an (mit Ablaufzeit, damit nie etwas für immer stumm bleibt) ---- */
  const halter=new Map(); const da=()=>{ try{ return ctx||(window.__mynaCtxDa?window.__mynaCtxDa():null); }catch(e){ return ctx; } };
  function ruhig(){ if(!halter.size) return false; const t=performance.now(); for(const [k,bis] of halter) if(t>bis) halter.delete(k); return halter.size>0; }
  function anhalten(){ try{ const c=da(); if(c&&c.state==="running") c.suspend().catch(()=>{}); }catch(e){} }
  function weiter(){ try{ if(ruhig()||!sichtbar) return; const c=da(); if(c&&(c.state==="suspended"||c.state==="interrupted")) c.resume().catch(()=>{}); }catch(e){} }
  function ruhe(name,an,maxMs){ name=String(name); if(an){ halter.set(name,performance.now()+(maxMs>0?maxMs:20000)); anhalten(); } else if(halter.delete(name)&&!ruhig()) setTimeout(weiter,160); }
  const still=()=>new Promise(res=>{ let n=0; (function w(){ const c=da(); if(!c||c.state!=="running"||!ruhig()||n++>14) return res(); anhalten(); setTimeout(w,20); })(); });
  const C=()=>{ try{ if(!ctx){ ctx=window.__mynaCtx?window.__mynaCtx():new (window.AudioContext||window.webkitAudioContext)(); } return ctx; }catch(e){ return null; } };
  const nz=()=>{ if(noiseBuf) return noiseBuf; const c=C(), b=c.createBuffer(1,c.sampleRate,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return (noiseBuf=b); };
  const hz=m=>440*Math.pow(2,(m-69)/12);
  /* ein Ton mit weicher Hüllkurve */
  function ton(dest,f,t0,d,o){ const c=C(); o=o||{}; const os=c.createOscillator(), g=c.createGain(); os.type=o.w||"triangle"; os.frequency.setValueAtTime(f,t0); if(o.f2) os.frequency.exponentialRampToValueAtTime(o.f2,t0+(o.fd||d));
    const v=Math.max(.0002,o.v||.1), a=o.a||.012; g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(v,t0+a); if(o.halt) g.gain.setValueAtTime(v,t0+Math.max(a,d-o.aus)); g.gain.exponentialRampToValueAtTime(.0001,t0+d);
    let n=os; if(o.lp){ const f1=c.createBiquadFilter(); f1.type="lowpass"; f1.frequency.value=o.lp; os.connect(f1); n=f1; } n.connect(g); g.connect(dest); os.start(t0); os.stop(t0+d+.05); }
  function rausch(dest,t0,d,o){ const c=C(); o=o||{}; const s=c.createBufferSource(), g=c.createGain(), f=c.createBiquadFilter(); s.buffer=nz(); f.type=o.typ||"bandpass"; f.frequency.setValueAtTime(o.f||2000,t0); if(o.f2) f.frequency.exponentialRampToValueAtTime(o.f2,t0+d); f.Q.value=o.q||1;
    g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v||.05),t0+(o.a||.005)); g.gain.exponentialRampToValueAtTime(.0001,t0+d); s.connect(f); f.connect(g); g.connect(dest); s.start(t0,Math.random()*.5); s.stop(t0+d+.05); }

  /* ================= Geräusche ================= */
  const PENTA=[523.25,587.33,659.25,783.99,880,1046.5,1174.7];
  function fx(name){ if(ruhig()) return true; /* das Mikrofon hört zu: kein Geräusch (sonst käme alles auf einmal, wenn der Ton weiterläuft) */ const v=volF(); if(v<=.01) return true; const c=C(); if(!c) return false; const d=c.destination, n=c.currentTime+.005, T=(f,t,dd,o)=>ton(d,f,n+t,dd,Object.assign({},o,{v:(o&&o.v||.1)*v})), R=(t,dd,o)=>rausch(d,n+t,dd,Object.assign({},o,{v:(o&&o.v||.05)*v}));
    const m=/^plink(\d)$/.exec(name);
    if(m){ const f=PENTA[Math.min(6,Math.max(0,+m[1]-1))]; T(f,0,.26,{w:"triangle",v:.16}); T(f*2,.0,.16,{w:"sine",v:.05}); }
    else if(name==="boing"){ T(190,0,.32,{w:"sine",v:.2,f2:520,fd:.11}); T(520,.11,.22,{w:"sine",v:.14,f2:270,fd:.2}); }
    else if(name==="serie"){ [659,784,988,1319].forEach((f,i)=>T(f,i*.06,.2,{v:.14})); T(2637,.24,.3,{w:"sine",v:.05}); }
    else if(name==="jubel"){ [523,659,784,1047,1319].forEach((f,i)=>T(f,i*.07,.28,{v:.13})); R(.05,.5,{f:5200,q:.7,v:.035,a:.12}); }
    else if(name==="fanfare"){ [[392,0,.13],[392,.15,.13],[392,.3,.13],[523,.45,.5],[659,.45,.5],[784,.45,.55]].forEach(([f,t,dd])=>{ T(f,t,dd,{w:"sawtooth",v:.085,lp:1900,a:.02}); T(f*2,t,dd,{w:"triangle",v:.04}); }); [1047,1319,1568,2093].forEach((f,i)=>T(f,.55+i*.07,.35,{w:"sine",v:.05})); }
    else if(name==="geschenk"){ T(520,0,.5,{w:"sine",v:.1,f2:1560,fd:.45}); [1319,1568,2093,2637].forEach((f,i)=>T(f,.18+i*.08,.3,{w:"sine",v:.06})); }
    else if(name==="wuff"){ for(const t of [0,.19]){ T(430,t,.11,{w:"sawtooth",v:.16,f2:235,fd:.1,lp:1250,a:.008}); T(640,t,.07,{w:"square",v:.045,f2:330,fd:.07,lp:1500}); R(t,.07,{f:950,q:1.6,v:.07}); } }
    else if(name==="hallo"){ T(784,0,.2,{w:"sine",v:.15}); T(1046.5,.17,.3,{w:"sine",v:.15}); }
    else if(name==="schritt"){ R(0,.055,{typ:"lowpass",f:schritt++%2?620:780,v:.055}); }
    else if(name==="sprung"){ T(300,0,.17,{w:"sine",v:.13,f2:760,fd:.15}); }
    else if(name==="lande"){ T(150,0,.1,{w:"sine",v:.15,f2:70,fd:.09}); R(0,.05,{typ:"lowpass",f:500,v:.06}); }
    else if(name==="kauf"){ R(0,.04,{f:3800,q:2,v:.1}); T(1318.5,.05,.55,{w:"sine",v:.12}); T(1760,.13,.7,{w:"sine",v:.12}); T(2637,.13,.5,{w:"sine",v:.04}); }
    else if(name==="sammeln"){ T(987.8,0,.08,{w:"square",v:.05,lp:2600}); T(1318.5,.075,.24,{w:"square",v:.05,lp:2600}); }
    else return false; return true; }

  /* ================= Musik: eigene Melodien ================= */
  const N=s=>{ if(s==="."||!s) return null; const m=/^([A-G])(#|b)?(\d)$/.exec(s); if(!m) return null; return {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+(+m[3]+1)*12; };
  const P=str=>str.split("|").map(b=>b.trim().split(/\s+/).map(N));
  /* je Takt 8 Achtel; Akkorde als Grundton + Töne (MIDI) */
  const LIEDER={
    start:{bpm:86,mel:P("G4 . E5 . D5 . C5 . | A4 . E5 . D5 . C5 . | F4 . C5 . A4 . F4 . | G4 . B4 . D5 . . . | E5 . G5 . E5 . C5 . | A4 . C5 . E5 . D5 . | F5 . E5 . D5 . C5 . | D5 . B4 . C5 . . ."),akk:[[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67],[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67]],schlag:0,klang:"glocke",bass:1},
    welt:{bpm:104,mel:P("E5 . G5 . E5 D5 C5 . | D5 . G5 . D5 . B4 . | C5 . E5 . A5 G5 E5 . | F5 E5 D5 C5 D5 . . . | E5 . G5 . C6 . G5 E5 | D5 . G5 B5 A5 G5 D5 . | A5 . F5 . A5 G5 F5 E5 | D5 . G4 . C5 . . ."),akk:[[48,60,64,67],[43,59,62,67],[45,57,60,64],[41,57,60,65],[48,60,64,67],[43,59,62,67],[41,57,60,65],[43,59,62,67]],schlag:1,klang:"marimba",bass:2},
    bauen:{bpm:98,mel:P("B4 D5 G5 D5 B4 D5 G5 . | C5 E5 G5 E5 C5 E5 G5 . | D5 F#5 A5 F#5 D5 F#5 A5 . | G5 . D5 . B4 . G4 . | B4 D5 G5 B5 G5 D5 B4 . | E5 G5 C6 G5 E5 C5 E5 . | F#5 A5 D6 A5 F#5 D5 A4 . | B4 . D5 . G5 . . ."),akk:[[43,59,62,67],[48,60,64,67],[50,57,62,66],[43,59,62,67],[43,59,62,67],[48,60,64,67],[50,57,62,66],[43,59,62,67]],schlag:1,klang:"zupf",bass:1},
    nacht:{bpm:74,mel:P("A5 . . C6 . . E6 . | G5 . . C6 . E6 . . | D6 . . F6 . . A5 . | G5 . E5 . C5 . . . | A5 . . C6 . . F6 . | E6 . . C6 . G5 . . | F5 . . A5 . . D6 . | C6 . . . G5 . . ."),akk:[[41,57,60,64],[45,55,60,64],[46,58,62,65],[48,55,60,64],[41,57,60,64],[45,55,60,64],[46,58,62,65],[48,55,60,64]],schlag:0,klang:"glocke",bass:1},
    laden:{bpm:96,mel:P("A4 . C5 . F5 . C5 A4 | F4 . A4 . D5 . A4 . | D5 . Bb4 . D5 F5 D5 . | E5 . C5 . G4 . . . | A4 . C5 . F5 . A5 . | G5 . F5 . D5 . A4 . | Bb4 . D5 . F5 . D5 . | C5 . E5 . F5 . . ."),akk:[[41,57,60,65],[38,57,62,65],[46,58,62,65],[48,55,60,64],[41,57,60,65],[38,57,62,65],[46,58,62,65],[48,55,60,64]],schlag:2,klang:"zupf",bass:2},
    rennen:{bpm:126,mel:P("D5 F#5 A5 F#5 D5 F#5 A5 D6 | B4 D5 G5 D5 B4 D5 G5 B5 | C#5 E5 A5 E5 C#5 E5 A5 . | D6 . A5 . F#5 . D5 . | F#5 A5 D6 A5 F#5 A5 D6 . | G5 B5 D6 B5 G5 B5 D6 . | E5 A5 C#6 A5 E5 A5 C#6 . | D6 . F#5 . D5 . . ."),akk:[[38,57,62,66],[43,59,62,67],[45,57,61,64],[38,57,62,66],[38,57,62,66],[43,59,62,67],[45,57,61,64],[38,57,62,66]],schlag:3,klang:"marimba",bass:2},
    spiel:{bpm:108,mel:P("E5 . C#5 E5 A5 . E5 . | F#5 . D5 F#5 A5 . F#5 . | G#5 . E5 G#5 B5 . G#5 . | A5 E5 C#5 E5 A4 . . . | C#5 . E5 . A5 . C#6 . | D6 . A5 . F#5 . D5 . | B4 . E5 . G#5 . B5 . | A5 . E5 . A4 . . ."),akk:[[45,57,61,64],[38,57,62,66],[40,56,59,64],[45,57,61,64],[45,57,61,64],[38,57,62,66],[40,56,59,64],[45,57,61,64]],schlag:1,klang:"marimba",bass:1}};
  function achtel(L,i,t,d){ const c=C(), bar=Math.floor(i/8)%L.mel.length, k=i%8, mitMel=runde%2===0||L===LIEDER.nacht, A=L.akk[bar];
    const m=L.mel[bar][k];
    if(m!=null&&mitMel){ const f=hz(m); if(L.klang==="glocke"){ ton(mg,f,t,d*3.2,{w:"sine",v:.085,a:.006}); ton(mg,f*2,t,d*1.6,{w:"sine",v:.022}); } else if(L.klang==="zupf"){ ton(mg,f,t,d*1.5,{w:"triangle",v:.1,a:.004}); } else { ton(mg,f,t,d*1.7,{w:"triangle",v:.095,a:.004}); ton(mg,f*3,t,d*.5,{w:"sine",v:.012}); } }
    if(!mitMel){ const ar=A[1+((k+bar)%3)]; if(k%2===0||L.bpm>110) ton(mg,hz(ar+12),t,d*1.4,{w:"sine",v:.05,a:.006}); }           /* Zwischen-Runde: sanftes Akkord-Spiel statt Melodie */
    if(k===0){ for(const n of A.slice(1)) ton(mg,hz(n),t,d*7.6,{w:"sine",v:.022,a:.25}); }                                       /* weicher Teppich */
    if(L.bass&&(k===0||(k===4&&L.bass>1))) ton(mg,hz(A[0]),t,d*(L.bass>1?3.2:6),{w:"triangle",v:.1,a:.01,lp:500}); if(L.bass>1&&k===3) ton(mg,hz(A[0]+7),t,d*.9,{w:"triangle",v:.06,lp:500});
    if(L.schlag){ if(L.schlag>=1&&k%2===1) rausch(mg,t,.04,{typ:"highpass",f:6500,v:.018}); if(L.schlag>=2&&(k===2||k===6)) rausch(mg,t,.05,{f:1800,q:2,v:.03}); if(L.schlag>=3&&k%4===0) ton(mg,120,t,.1,{w:"sine",v:.1,f2:55,fd:.09}); } }
  function ziel(){ const u=volM(); if(u<=.01||!sichtbar) return 0; return u*.6*(duckAn||wachAn||performance.now()<leiseBis?.2:1); }
  function takt(){ const c=C(); if(!c) return;
    if(ruhig()){ if(c.state==="running") c.suspend().catch(()=>{}); return; }                      /* Ruhe fürs Mikrofon: Ton-Kanal bleibt angehalten */
    if(wunsch!==lied&&mg){ lied=wunsch; schritt=0; runde=0; naechste=0; }
    if(c.state!=="running"){ if(sichtbar&&(volM()>.01||volF()>.01)&&(c.state==="suspended"||c.state==="interrupted")) c.resume().catch(()=>{}); return; }
    if(!mg){ mg=c.createGain(); mg.gain.value=0; mg.connect(c.destination); }
    mg.gain.setTargetAtTime(ziel(),c.currentTime,.09);
    const L=lied&&LIEDER[lied]; if(!L||volM()<=.01||!sichtbar) return; const d=60/L.bpm/2; if(naechste<c.currentTime) naechste=c.currentTime+.06;
    while(naechste<c.currentTime+.4){ try{ achtel(L,schritt,naechste,d); }catch(e){} schritt++; if(schritt>=L.mel.length*8){ schritt=0; runde++; } naechste+=d; } }
  /* Ort automatisch erkennen (kein Eingriff in die einzelnen Spiele nötig) */
  function ort(){ try{ if(document.querySelector(".rc")) return "rennen"; const S=window.__rg; if(S&&S.on&&document.getElementById("rg")){ if(S.mini||S.paused) return "spiel"; if(S.room) return "laden"; return S.phase==="night"?"nacht":S.phase==="build"?"bauen":S.phase==="shop"?"laden":"welt"; }
      const f=document.getElementById("fly"); if(f&&!f.hidden){ const m=(window.__lunoFly||{}).mode; return /rennen|lauf|robo/.test(m||"")?"rennen":"spiel"; } return "start"; }catch(e){ return "start"; } }
  function start(){ if(timer) return; timer=setInterval(()=>{ try{ wunsch=window.__klangFest!==undefined?window.__klangFest:ort(); takt(); }catch(e){} },110); }
  addEventListener("pointerdown",()=>{ start(); },true); addEventListener("keydown",()=>{ start(); },true);
  document.addEventListener("visibilitychange",()=>{ sichtbar=!document.hidden; try{ if(mg&&ctx) mg.gain.setTargetAtTime(ziel(),ctx.currentTime,.05); }catch(e){} });
  const duck=an=>{ duckAn=!!an; if(!an) leiseBis=performance.now()+350; try{ if(mg&&ctx) mg.gain.setTargetAtTime(ziel(),ctx.currentTime,.07); }catch(e){} };
  /* «Myna» rufen hört im Hintergrund mit: Musik nur leise (kein Anhalten – das Kind spielt ja weiter) */
  const wach=an=>{ wachAn=!!an; try{ if(mg&&ctx) mg.gain.setTargetAtTime(ziel(),ctx.currentTime,.1); }catch(e){} };
  /* Wer zuhört, meldet sich über js/mikro.js (Klang.ruhe) – dort ist geregelt, wer wann dran ist. Klang.mic bleibt für alte Aufrufe. */
  const mic=an=>ruhe("mic",an,12000);
  window.Klang={fx,musik:n=>{ window.__klangFest=n===undefined?undefined:n; },duck,mic,ruhe,ruhig,still,wach,neu:()=>{ try{ if(mg&&ctx) mg.gain.setTargetAtTime(ziel(),ctx.currentTime,.05); }catch(e){} },ort,lieder:()=>Object.keys(LIEDER),
    _dbg:()=>({lied,schritt,runde,laut:mg?+mg.gain.value.toFixed(3):null,zustand:ctx?ctx.state:null,ziel:+ziel().toFixed(3),ruhig:ruhig(),halter:[...halter.keys()]})};
})();
