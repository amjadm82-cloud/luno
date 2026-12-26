/* MynaLingua – Myna redet mit dem Kind (sicher, ohne freie KI)
   Myna versteht NUR feste Stichwörter (config/myna-gespraech.json) und antwortet NUR mit festen, vorbereiteten Sätzen
   (als Audio vorproduziert, Stimme Aoede). Kein Internet, keine Suche, nichts wird gespeichert oder gesendet.
   Unbekannte Fragen: «Das weiss ich noch nicht. Frag Mama oder Papa!» – nur ein Zähler (keine Texte) in localStorage.
   Eltern-Schalter: localStorage luno.gespraech.aus = "1".
   MynaTalk.ready() · MynaTalk.on() · MynaTalk.understand(text, ort) → {typ:"ziel"|"frage"|"unbekannt", …} · MynaTalk.answer(m, ctx) → Satz
   MynaTalk.listen() → erkannter Text oder null (max. 8 s) · MynaTalk.startSatz(name) */
(function(){
  const EN=()=>((window.I18N&&I18N.lang)||"de")==="en", L=o=>o?(EN()?o.en:o.de):"";
  let C=null;
  const ready=async()=>{ if(C) return C; try{ C=await fetch("config/myna-gespraech.json",{cache:"no-cache"}).then(r=>r.json()); }catch(e){ C={ziele:[],fragen:[],orte:{},ortWoerter:{}}; } return C; };
  const on=()=>{ try{ return localStorage.getItem("luno.gespraech.aus")!=="1"; }catch(e){ return true; } };
  const fill=(s,o)=>String(s||"").replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!=null&&o[k]!==""?o[k]:"").replace(/\s+([!?.,])/g,"$1").replace(/\s{2,}/g," ").replace(/\b1 Wörter\b/g,"1 Wort").replace(/\b1 more words\b/g,"1 more word").trim();
  const norm=t=>" "+String(t||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()+" ";
  function lev(a,b){ if(a===b) return 0; const m=a.length,n=b.length; if(Math.abs(m-n)>2) return 9; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
  const near=(w,k)=>w===k||(k.length>=5&&w.length>=4&&lev(w,k)<=(k.length>=8?2:1));
  /* Treffer-Länge eines Stichworts (ganze Wörter, tolerant bei ähnlichen Wörtern) */
  function hit(t,k){ const nk=norm(k).trim(); if(!nk) return 0; if(t.includes(" "+nk+" ")) return nk.length+2; const ws=t.trim().split(" "), kw=nk.split(" ");
    for(let i=0;i+kw.length<=ws.length;i++) if(kw.every((k2,j)=>near(ws[i+j],k2))) return nk.length; return 0; }
  const keys=x=>[...(x.de||[]),...(x.en||[])];
  /* ort: "home" oder "welt" */
  function understand(text,ort){ const t=norm(text); if(!t.trim()) return {typ:"nichts"};
    let best=null, bl=0;
    for(const f of C.fragen||[]) for(const k of keys(f)){ const h=hit(t,k); if(!h) continue; const s=h+(k.split(" ").length>1?1:0); if(s>bl){ best={typ:"frage",f}; bl=s; } }
    for(const z of C.ziele||[]) for(const k of keys(z)){ const s=hit(t,k); if(s>bl){ best={typ:"ziel",z}; bl=s; } }
    const wo=(C.fragen||[]).find(f=>f.id==="wo"); if(wo&&keys(wo).some(k=>hit(t,k)>0)){ best={typ:"frage",f:wo,ort:whereTo(t)}; }
    if(!best){ count(); return {typ:"unbekannt"}; } return best; }
  function whereTo(t){ let best=null, bl=0; for(const [id,ws] of Object.entries(C.ortWoerter||{})) for(const k of ws){ const s=hit(t,k); if(s>bl){ best=id; bl=s; } } return best; }
  function count(){ try{ localStorage.setItem("luno.gespraech.unbekannt",String((+localStorage.getItem("luno.gespraech.unbekannt")||0)+1)); }catch(e){} }
  /* Satz bauen – nur feste Sätze, Platzhalter mit Spielwerten (Name, Taler …) */
  function answer(m,ctx){ ctx=ctx||{}; const v={name:ctx.name||"",taler:ctx.taler,kaufen:ctx.kaufen,wort:ctx.wort,n:ctx.n,ort:m.ort&&C.orte[m.ort]?L(C.orte[m.ort]):""};
    if(m.typ==="unbekannt") return L(C.unbekannt);
    if(m.typ==="ziel") return L(m.z.sagt);
    const f=m.f;
    if(f.id==="witz"){ const w=f.witze||[]; const i=(+sessionStorage.getItem("myna.witz")||0)%Math.max(1,w.length); sessionStorage.setItem("myna.witz",String(i+1)); return L(w[i]); }
    if(f.id==="kaufen"&&!ctx.kaufen) return L(f.antwortWenig);
    if(f.id==="wo"&&(!m.ort||!ctx.hatOrt)) return L(f.antwortGibtsNicht);
    if(f.id==="nochmal"&&!ctx.wort) return L(f.antwortKeinWort);
    if(f.id==="spiel"&&ctx.welt) return L(f.antwortWelt);
    return fill(L(f.antwort),v); }
  /* Gerät hört einmal zu (max. 8 s), Text wird sofort mit der Liste verglichen und verworfen */
  function listen(){ return new Promise(res=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR) return res(null); let r, done=false, alts=[]; const fin=v=>{ if(done) return; done=true; try{ r.abort(); }catch(e){} res(v); };
    try{ window.__mikroQuelle=window.__mikroQuelle||"myna"; r=new SR(); }catch(e){ return res(null); } r.lang=EN()?"en-GB":"de-DE"; r.interimResults=false; r.maxAlternatives=3; r.continuous=false;
    r.onresult=e=>{ for(const x of e.results) for(const y of x) alts.push(y.transcript); fin(alts.join(" ")); }; r.onerror=()=>fin(alts.length?alts.join(" "):null); r.onend=()=>fin(alts.length?alts.join(" "):null);
    try{ r.start(); }catch(e){ fin(null); } setTimeout(()=>fin(alts.length?alts.join(" "):null),8000); }); }
  const startSatz=name=>fill(L(name?C.start:C.startOhneName),{name});
  window.MynaTalk={ready,on,understand,answer,listen,startSatz,satz:k=>C?L(C[k]):"",unbekanntZahl:()=>{ try{ return +localStorage.getItem("luno.gespraech.unbekannt")||0; }catch(e){ return 0; } },get cfg(){ return C; }};
})();
