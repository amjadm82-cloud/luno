/* MynaLingua – Wunsch-Stern (Ryans Idee, neu nach Abmachung mit Ryan)
   • Kleiner Wunsch nach jedem fertigen, richtig gesprochenen Wort (Wert bis config.kleinMax Taler).
   • GROSSER Wunsch nach config.grossNachWoertern (5) richtigen Wörtern oder neuer Stufe.
   • Fair: Myna sagt immer ehrlich, was passiert. Nie still etwas anderes geben.
     Zu gross für einen kleinen Wunsch → «Wow, das ist ein grosser Wunsch! Sag noch X Wörter, dann gehört er dir.» – gemerkt
     und nach den Wörtern automatisch erfüllt («Meine Wünsche» zeigt den Fortschritt).
   • Taler: genau die gesagte Zahl; über der Grenze erklärt Myna die Grenze und bietet das Maximum an (Ja/Nein).
   • Autos: «Ich will ein Auto», «free car» … → «Welches Auto?» mit Karten (antippen oder sagen).
   • Erkennung NUR gegen feste Listen (config/wuensche.json), tolerant (ähnliche Wörter). Nichts wird gespeichert oder gesendet.
   • 1 Wunsch = 1 Sache («alles» → «Such dir eine Sache aus!»). Ohne Mikrofon: Wunsch-Karten. Nie echtes Geld.
   Wunsch.init(api) · Wunsch.word() (nach jedem richtigen Wort) · Wunsch.earn("klein"|"gross") · Wunsch.panel() · Wunsch.offen() · Wunsch.on() */
(function(){
  const EN=()=>((window.I18N&&I18N.lang)||"de")==="en", L=(de,en)=>EN()?en:de;
  let C=null, A=null, busy=false;
  const DEF={klein:[],gross:[],saetze:{},kleinMax:250,grossMax:1000,grossNachWoertern:5,maxOffen:10,karten:3,autoKarten:6,taler:{klein:250,gross:1000}};
  const cfg=async()=>{ if(C) return C; try{ C=Object.assign({},DEF,await fetch("config/wuensche.json",{cache:"no-cache"}).then(r=>r.json())); }catch(e){ C=Object.assign({},DEF); } return C; };
  const fill=(s,o)=>String(s||"").replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!=null?o[k]:m).replace(/\b1 Wörter\b/g,"1 Wort").replace(/\b1 more words\b/g,"1 more word");
  const S=(k,o)=>{ const s=(C.saetze||{})[k]; return s?fill(EN()?s.en:s.de,o):""; };
  const on=()=>{ try{ return localStorage.getItem("luno.wunsch.aus")!=="1"; }catch(e){ return true; } };
  const st=()=>A&&A.store, get=(k,d)=>{ const v=st()&&st().get(k,d); return v==null?d:v; }, set=(k,v)=>st()&&st().set(k,v);
  const getOffen=()=>get("wunsch.offen",[])||[], setOffen=v=>set("wunsch.offen",v);
  const need=()=>C.grossNachWoertern||5;
  const prog=()=>Math.min(need(),+get("wunsch.fortschritt",0)||0);           /* richtige Wörter seit dem letzten grossen Wunsch */
  const pending=()=>get("wunsch.gemerkt",null);                                 /* gemerkter grosser Wunsch */
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* ---------- Text verstehen (nur feste Listen) ---------- */
  const norm=t=>" "+String(t||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/é|è|ê/g,"e").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()+" ";
  function lev(a,b){ if(a===b) return 0; const m=a.length,n=b.length; if(Math.abs(m-n)>2) return 9; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
  const near=(w,k)=>{ if(w===k) return true; if(k.length<4||w.length<4) return false; const d=lev(w,k); return d<=(k.length>=7?2:1); };
  /* Füllwörter («ich will», «gratis», «free», Artikel …) entfernen – sie dürfen nie selbst etwas auslösen */
  function clean(text){ let t=norm(text); for(const f of [...((C.fuellwoerter||{}).de||[]),...((C.fuellwoerter||{}).en||[])]){ const nf=norm(f).trim(); if(nf) t=t.split(" "+nf+" ").join(" "); } return t.replace(/\s+/g," "); }
  function hasKey(t,k){ const nk=norm(k).trim(); if(nk.length<2) return 0; if(t.includes(" "+nk+" ")) return nk.length+1; const ws=t.trim().split(" "), kw=nk.split(" ");
    if(kw.length===1) return ws.some(w=>near(w,nk)||(nk.length>=5&&w.length>=5&&(w.startsWith(nk)||nk.startsWith(w))))?nk.length:0;
    for(let i=0;i+kw.length<=ws.length;i++) if(kw.every((k2,j)=>near(ws[i+j],k2))) return nk.length; return 0; }
  /* Zahlen: Ziffern oder Zahlwörter (DE/EN), z. B. «1000», «tausend», «zweihundertfünfzig», «two hundred fifty» */
  const NUM_DE={null:0,ein:1,eins:1,eine:1,einen:1,zwei:2,drei:3,vier:4,fuenf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwoelf:12,dreizehn:13,vierzehn:14,fuenfzehn:15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19,zwanzig:20,dreissig:30,vierzig:40,fuenfzig:50,sechzig:60,siebzig:70,achtzig:80,neunzig:90};
  const NUM_EN={zero:0,one:1,a:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
  function deWord(w){ /* zusammengesetzte deutsche Zahl bis 999999 */ if(!w) return null; let total=0, rest=w;
    const part=s=>{ if(s==="") return 0; if(NUM_DE[s]!=null) return NUM_DE[s]; const i=s.indexOf("und"); if(i>0){ const a=NUM_DE[s.slice(0,i)], b=NUM_DE[s.slice(i+3)]; if(a!=null&&b!=null&&b>=20) return a+b; } return null; };
    const hund=s=>{ const i=s.indexOf("hundert"); if(i<0) return part(s); const a=s.slice(0,i)===""?1:part(s.slice(0,i)), b=part(s.slice(i+7)); return a!=null&&b!=null?a*100+b:null; };
    const ti=rest.indexOf("tausend"); if(ti>=0){ const a=rest.slice(0,ti)===""?1:hund(rest.slice(0,ti)); if(a==null) return null; total=a*1000; rest=rest.slice(ti+7); }
    const h=hund(rest); return h==null?null:total+h; }
  function parseNum(text){ const t=norm(text); const d=t.match(/ (\d{1,3}(?:[ .']\d{3})+|\d+) /); if(d) return +d[1].replace(/[ .']/g,"");
    for(const w of t.trim().split(" ")){ if(w.length<3) continue; if(/hundert|tausend|zig|ssig|zehn|und/.test(w)){ const v=deWord(w); if(v!=null&&v>0) return v; } }
    const ws=t.trim().split(" "); let cur=0, tot=0, hit=false; for(const w of ws){ if(NUM_EN[w]!=null&&w!=="a"){ cur+=NUM_EN[w]; hit=true; } else if(w==="hundred"&&hit){ cur*=100; } else if(w==="thousand"&&(hit||cur===0)){ tot+=(cur||1)*1000; cur=0; hit=true; } else if(w==="and"&&hit){} else if(hit) break; }
    if(hit&&tot+cur>0) return tot+cur; for(const w of ws){ if(NUM_DE[w]!=null&&NUM_DE[w]>1) return NUM_DE[w]; } return null; }

  /* Alles, was man sich wünschen kann (feste Liste) */
  function catalog(){ const out=[];
    for(const w of C.klein||[]) out.push({id:"k:"+w.id,kind:"klein",n:L(w.de,w.en),e:w.e,keys:[...(w.stichwoerter.de||[]),...(w.stichwoerter.en||[])],price:0});
    for(const it of (A.shop?A.shop():[])){ const ks=(C.ladenStichwoerter||{})[it.id]||{}; out.push({id:"s:"+it.id,kind:"laden",type:it.type,n:it.n,e:it.e,price:it.price||0,owned:!!it.owned,vip:!!it.vip,keys:[it.n,...(it.keys||[]),...(ks.de||[]),...(ks.en||[])],shop:it}); }
    for(const w of C.gross||[]) out.push({id:"g:"+w.id,kind:"gross",n:L(w.de,w.en),e:w.e,keys:[...(w.stichwoerter.de||[]),...(w.stichwoerter.en||[])],price:1e9,onlyBig:true});
    return out; }
  const tooBig=c=>!!(c.onlyBig||c.price>C.kleinMax);
  const keysOf=k=>[...((C[k]||{}).de||[]),...((C[k]||{}).en||[])];
  function match(text){ const t=clean(text); if(!t.trim()) return {none:true};
    const items=catalog(); let best=null, bl=0;
    for(const c of items) for(const k of c.keys){ const s=hasKey(t,k); if(s>bl){ best=c; bl=s; } }
    const talerHit=keysOf("talerWoerter").some(k=>hasKey(t,k)), num=parseNum(text);
    if(talerHit&&(!best||best.id==="k:taler"||num!=null)) return {taler:true,amount:num};
    if(keysOf("alles").some(k=>hasKey(t,k))&&!best) return {alles:true};
    if(best) return {item:best};
    if(keysOf("autoWoerter").some(k=>hasKey(t,k))) return {auto:true};
    return {none:true}; }
  const allowedNow=(c,gross)=>!c.owned&&(gross||!tooBig(c));
  function cards(gross){ const pool=catalog().filter(c=>allowedNow(c,gross)&&c.id!=="k:taler"); const pick=[]; const want=C.karten||3;
    if(gross){ const bigs=pool.filter(tooBig); if(bigs.length) pick.push(bigs[Math.floor(Math.random()*bigs.length)]); }
    const shopPool=pool.filter(c=>c.kind==="laden"&&!pick.includes(c)); if(shopPool.length) pick.push(shopPool[Math.floor(Math.random()*shopPool.length)]);
    pick.push(talerItem(gross?C.grossMax:C.kleinMax)); /* Taler-Karte = ehrliche Grenze (gross 1000, klein 250) */
    const rest=pool.filter(c=>!pick.includes(c)).sort(()=>Math.random()-.5); while(pick.length<want&&rest.length) pick.push(rest.shift()); return pick.slice(0,want); }
  const talerItem=n=>({id:"t:"+n,kind:"taler",amount:n,n:L(n+" Mond-Taler",n+" moon coins"),e:"🪙",price:n});
  const cars=gross=>catalog().filter(c=>c.kind==="laden"&&c.type==="auto"&&!c.owned).sort((a,b)=>a.price-b.price);

  /* ---------- Oberfläche ---------- */
  function style(){ if(document.getElementById("ws-style")) return; const s=document.createElement("style"); s.id="ws-style"; s.textContent=`
  .ws-ov{position:fixed;inset:0;z-index:95;background:radial-gradient(circle at 50% 40%,#3b2f9acc,#0b1640ee);display:flex;align-items:center;justify-content:center;font:800 1.1rem Nunito,system-ui,sans-serif;color:#fff;touch-action:manipulation;overflow:auto}
  .ws-box{width:min(94vw,760px);text-align:center;padding:16px;max-height:100vh}
  .ws-star{font-size:clamp(4rem,16vw,8rem);line-height:1;filter:drop-shadow(0 0 24px #ffd36e);animation:wsPulse 1.2s ease-in-out infinite}
  @keyframes wsPulse{50%{transform:scale(1.12) rotate(8deg)}}
  .ws-t{font:900 clamp(1.3rem,4.6vw,2.2rem) Nunito,sans-serif;margin:6px 0 12px}
  .ws-mic{width:clamp(110px,24vw,160px);height:clamp(110px,24vw,160px);border-radius:50%;border:0;background:#ffd36e;box-shadow:0 8px 0 #c99a2e;font-size:clamp(3rem,9vw,4.2rem);cursor:pointer}
  .ws-mic.on{background:#5ee6c4;box-shadow:0 0 0 10px #5ee6c466;animation:wsPulse 1s infinite}.ws-mic.sm{width:84px;height:84px;font-size:2.4rem}
  .ws-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px}
  .ws-btn{border:0;border-radius:18px;padding:14px 20px;font:900 1.15rem Nunito,sans-serif;background:#efeaff;color:#2a2160;min-height:56px;cursor:pointer}.ws-btn.ja{background:#2fb84a;color:#fff}.ws-btn.nein{background:#e3263d;color:#fff}
  .ws-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-top:10px}
  .ws-card{border:4px solid #ffd36e;border-radius:22px;background:#fffdf5;color:#2a2160;padding:10px 8px;font:900 1.02rem Nunito,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}
  .ws-card.vip{border-color:#ff5ea8;background:linear-gradient(#fff6fb,#ffe3f1)}.ws-card .e{font-size:2.8rem;line-height:1.1}.ws-card small{font-weight:700;opacity:.75}
  .ws-heard{min-height:1.4em;opacity:.85;font-weight:700}
  .ws-prog{background:#ffffff22;border-radius:16px;padding:10px 14px;margin:8px auto;max-width:520px}.ws-bar{height:16px;border-radius:9px;background:#ffffff33;overflow:hidden;margin-top:6px}.ws-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd36e,#ff9f1c)}
  .ws-list .ws-card{flex-direction:row;justify-content:center}`; document.head.append(s); }
  function ov(html){ style(); const d=document.createElement("div"); d.className="ws-ov"; d.innerHTML=`<div class="ws-box">${html}</div>`; document.body.append(d); d.addEventListener("pointerdown",e=>e.stopPropagation()); return d; }
  const say=t=>{ if(t&&A&&A.say) A.say(t); };
  const progHTML=()=>{ const p=prog(), n=need(), g=pending(); return `<div class="ws-prog">🌟 ${g?esc(L("Gemerkt: ","Saved: "))+g.e+" "+esc(g.n)+" – ":""}${esc(L(`${p} von ${n} Wörtern bis zum grossen Wunsch`,`${p} of ${n} words to the big wish`))}<div class="ws-bar"><i style="width:${Math.round(p/n*100)}%"></i></div></div>`; };

  /* Spracherkennung des Geräts, einmal kurz (max. 6 s) – Text wird nur mit den festen Listen verglichen und sofort verworfen */
  function listen(){ return new Promise(res=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR) return res(null); let r, done=false, alts=[]; const fin=v=>{ if(done) return; done=true; try{ r.abort(); }catch(e){} res(v); };
    try{ window.__mikroQuelle="wunsch"; r=new SR(); }catch(e){ return res(null); } r.lang=EN()?"en-GB":"de-DE"; r.interimResults=false; r.maxAlternatives=5; r.continuous=false;
    r.onresult=e=>{ for(const x of e.results) for(const y of x) alts.push(y.transcript); fin(alts.join(" | ")); }; r.onerror=()=>fin(alts.length?alts.join(" | "):null); r.onend=()=>fin(alts.length?alts.join(" | "):null);
    try{ r.start(); }catch(e){ fin(null); } setTimeout(()=>fin(alts.length?alts.join(" | "):null),6000); }); }
  const canListen=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition)&&!(A&&A.noMic&&A.noMic());

  /* Einlösen – Myna sagt genau, was das Kind bekommt */
  function grant(c){ if(c.kind==="taler") A.grant({type:"taler",amount:c.amount}); else A.grant(c.kind==="laden"?{type:"laden",id:c.shop.id}:{type:c.kind,id:c.id.slice(2)});
    if(A.sfx) A.sfx("win"); const msg=S("bekommst",{x:c.n}); say(msg); A.banner&&A.banner("✨ "+c.e+" "+esc(c.n)+"<br><small>"+esc(msg)+"</small>",3.4); }
  const ser=c=>({id:c.id,kind:c.kind,n:c.n,e:c.e,price:c.price,amount:c.amount});
  /* gemerkten grossen Wunsch erfüllen (nach den Wörtern) */
  function fulfilPending(){ const g=pending(); if(!g) return false; set("wunsch.gemerkt",null);
    let c=g.kind==="taler"?talerItem(g.amount):catalog().find(x=>x.id===g.id);
    if(!c||c.owned){ const n=Math.min(C.grossMax,g.price||C.grossMax); c=talerItem(n); say(S("schon_ersatz",{x:g.n,n})); }
    else say(S("gemerkt_da",{x:c.n}));
    grant(c); return true; }

  /* Haupt-Ablauf eines Wunsches. true = eingelöst, false = aufgehoben («Später») */
  async function run(gross){ if(busy) return null; busy=true; await cfg(); A.pause&&A.pause(true);
    try{ return await new Promise(res=>{ let d=null; const box=()=>d.querySelector(".ws-box"); const close=v=>{ if(d) d.remove(); res(v); };
      const yesNo=(e,t,ja,nein)=>{ box().innerHTML=`<div class="ws-star">${e}</div><div class="ws-t">${esc(t)}</div><div class="ws-row"><button class="ws-btn ja">✅ ${L("Ja","Yes")}</button><button class="ws-btn nein">❌ ${L("Nein","No")}</button></div>`;
        say(t); box().querySelector(".ja").onclick=ja; box().querySelector(".nein").onclick=nein; };
      const confirm=c=>yesNo(c.e,S("frage",{x:c.n}),()=>{ grant(c); close(true); },()=>showCards());
      const micBtn=(sm)=>canListen()?`<button class="ws-mic${sm?" sm":""}" aria-label="${L("Wunsch sagen","Say your wish")}">🎤</button><div class="ws-heard"></div>`:"";
      const showCards=(why,list)=>{ const cs=list||cards(gross); box().innerHTML=`<div class="ws-t">${esc(why||S("karten"))}</div>${list?micBtn(true):""}<div class="ws-cards">${cs.map((c,i)=>`<button class="ws-card${c.vip?" vip":""}" data-i="${i}"><span class="e">${c.e}</span>${esc(c.n)}${c.kind==="laden"&&c.price?`<small>${c.vip?"VIP · ":""}${c.price} ${L("Taler","coins")}</small>`:""}</button>`).join("")}</div><div class="ws-row"><button class="ws-btn" data-later>⏳ ${L("Später","Later")}</button></div>`;
        say(why||S("karten")); box().querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>pick(cs[+b.dataset.i])); box().querySelector("[data-later]").onclick=later; if(list) wireMic(heard=>{ const m=match(heard); if(m.item&&cs.includes(m.item)) return pick(m.item); if(m.item) return decide(m); showCards(S("nicht_verstanden"),list); }); };
      /* Karte angetippt: bei zu grossen Sachen ehrlich merken statt still etwas anderes */
      const pick=c=>{ if(!gross&&tooBig(c)) return remember(c); if(c.kind==="taler") return grant(c),close(true); grant(c); close(true); };
      const remember=c=>{ const g=pending(); if(g&&g.id!==c.id){ return showCards(S("schon_gemerkt",{x:g.n})); }
        set("wunsch.gemerkt",ser(c)); const left=need()-prog(); const t=S("gross_merken",{n:left}); A.onOffen&&A.onOffen();
        box().innerHTML=`<div class="ws-star">${c.e}</div><div class="ws-t">${esc(t)}</div>${progHTML()}<div class="ws-row"><button class="ws-btn ja" data-ok>👍 ${L("Super!","Great!")}</button></div>`; say(t);
        box().querySelector("[data-ok]").onclick=()=>showCards(S("noch_klein")); };
      const later=()=>{ const o=getOffen(); if(o.length>=(C.maxOffen||10)){ say(S("voll")); return; } o.push({g:!!gross,at:Date.now()}); setOffen(o); say(S("spaeter")); A.onOffen&&A.onOffen(); close(false); };
      /* Taler: genau die gesagte Zahl; über der Grenze ehrlich das Maximum anbieten */
      const taler=n=>{ const max=gross?C.grossMax:C.kleinMax;
        if(n==null||n<=0) return yesNo("🪙",S("taler_wieviel",{max}),()=>{ grant(talerItem(max)); close(true); },()=>showCards());
        if(n<=max) return yesNo("🪙",S("frage",{x:L(n+" Mond-Taler",n+" moon coins")}),()=>{ grant(talerItem(n)); close(true); },()=>showCards());
        if(!gross&&n<=C.grossMax) return yesNo("🪙",S("taler_grenze_klein",{n,max,gmax:C.grossMax,left:need()-prog()}),()=>{ grant(talerItem(max)); close(true); },()=>remember(talerItem(n)));
        yesNo("🪙",S("taler_grenze",{n,max}),()=>{ grant(talerItem(max)); close(true); },()=>showCards()); };
      const decide=m=>{ if(m.alles) return showCards(S("eine_sache")); if(m.taler) return taler(m.amount);
        if(m.auto){ const cs=cars(gross).slice(0,C.autoKarten||6); if(!cs.length) return showCards(S("alle_autos")); return showCards(S("welches_auto"),cs); }
        if(!m.item) return showCards(S("nicht_verstanden"));
        if(m.item.owned) return showCards(S("schon"));
        if(!gross&&tooBig(m.item)) return remember(m.item);
        confirm(m.item); };
      const wireMic=fn=>{ const mic=box().querySelector(".ws-mic"); if(!mic) return; mic.onclick=async()=>{ if(mic.classList.contains("on")) return; A.stopSay&&A.stopSay(); mic.classList.add("on"); const heard=await listen(); mic.classList.remove("on");
        if(!heard){ const h=box().querySelector(".ws-heard"); if(h) h.textContent=S("nicht_gehoert"); say(S("nicht_gehoert")); return; } fn(heard); }; };
      d=ov(`<div class="ws-star">${gross?"🌟":"⭐"}</div><div class="ws-t">${esc(gross?S("frei_gross"):S("frei"))}</div>${micBtn()}
        <div class="ws-row">${canListen()?`<button class="ws-btn" data-cards>🃏 ${L("Wunsch-Karten","Wish cards")}</button>`:""}<button class="ws-btn" data-later>⏳ ${L("Später","Later")}</button></div>`);
      box().querySelector("[data-later]").onclick=later;
      if(!canListen()){ say(gross?S("frei_gross"):S("frei")); setTimeout(()=>showCards(),900); return; }
      say((gross?S("frei_gross"):S("frei"))+" "+S("sag"));
      box().querySelector("[data-cards]").onclick=()=>showCards();
      wireMic(heard=>decide(match(heard))); }); }
    finally{ busy=false; A.pause&&A.pause(false); } }

  async function earn(kind){ if(!A||!on()) return false; await cfg(); return run(kind==="gross"); }
  /* Nach jedem richtig gesprochenen Wort: Fortschritt zählen; nach 5 Wörtern gemerkten Wunsch erfüllen oder grossen Wunsch geben */
  async function word(forceBig){ if(!A||!on()) return null; await cfg(); let p=prog()+1;
    if(p>=need()||forceBig){ set("wunsch.fortschritt",0); A.onOffen&&A.onOffen(); if(pending()){ fulfilPending(); return earn("klein"); } return earn("gross"); }
    set("wunsch.fortschritt",p); A.onOffen&&A.onOffen(); return earn("klein"); }
  /* «Meine Wünsche»: Fortschritt, gemerkter grosser Wunsch, aufgehobene Wünsche */
  async function panel(){ if(!A) return; await cfg(); if(busy) return; busy=true; A.pause&&A.pause(true); const o=getOffen();
    const d=ov(`<div class="ws-t">⭐ ${L("Meine Wünsche","My wishes")} (${o.length}/${C.maxOffen||10})</div>${progHTML()}
      ${o.length?`<div class="ws-cards ws-list">${o.map((w,i)=>`<button class="ws-card" data-i="${i}"><span class="e">${w.g?"🌟":"⭐"}</span>${w.g?L("Grosser Wunsch","Big wish"):L("Wunsch","Wish")}</button>`).join("")}</div>`:`<p>${esc(S("keine_gespart"))}</p>`}
      <div class="ws-row"><button class="ws-btn" data-x>✕ ${L("Schliessen","Close")}</button></div>`);
    say(S("panel",{n:need()-prog()}));
    const end=()=>{ d.remove(); busy=false; A.pause&&A.pause(false); };
    d.querySelector("[data-x]").onclick=end;
    d.querySelectorAll("[data-i]").forEach(b=>b.onclick=async()=>{ const i=+b.dataset.i, w=getOffen()[i]; end(); if(!w) return; const oo=getOffen(); oo.splice(i,1); setOffen(oo); A.onOffen&&A.onOffen(); await run(w.g); }); }
  window.Wunsch={init:a=>{ A=a; cfg(); },earn,word,panel,list:panel,offen:()=>getOffen().length,fortschritt:()=>({have:C?prog():0,need:C?need():5,gemerkt:pending()}),on,
    match:(t)=>cfg().then(()=>match(t)),parseNum:t=>parseNum(t),cards:g=>cfg().then(()=>cards(g)),get busy(){ return busy; }};
})();
