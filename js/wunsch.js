/* MynaLingua – Wunsch-Stern (Teil D, Ryans Idee)
   Nach jedem fertigen, richtig gesprochenen (oder ohne Mikrofon richtig gelösten) Wort: kleiner Wunsch.
   Nach einem Themenpaket (config/wuensche.json → paketWoerter) oder einer neuen Stufe: grosser Wunsch.
   Das Kind sagt seinen Wunsch – erkannt wird NUR gegen feste Listen (Laden-Sachen, Wunsch-Karten, Stichwörter DE/EN).
   Nichts wird gespeichert oder verschickt (nur das Ergebnis, z. B. «Helm gehört dir»). 1 Wunsch = 1 Sache. Nie echtes Geld.
   Eltern können den Wunsch-Stern im Elternbereich ausschalten (localStorage luno.wunsch.aus = "1").
   Wunsch.init(api) · Wunsch.earn("klein"|"gross") · Wunsch.list() · Wunsch.offen() · Wunsch.on() · Wunsch.dbg */
(function(){
  const EN=()=>((window.I18N&&I18N.lang)||"de")==="en", L=(de,en)=>EN()?en:de;
  let C=null, A=null, busy=false;
  const cfg=async()=>{ if(C) return C; try{ C=await fetch("config/wuensche.json",{cache:"no-cache"}).then(r=>r.json()); }catch(e){ C={klein:[],gross:[],saetze:{},wunschWert:250,maxOffen:10,paketWoerter:10,karten:3}; } return C; };
  const S=k=>{ const s=(C.saetze||{})[k]; return s?(EN()?s.en:s.de):""; };
  const on=()=>{ try{ return localStorage.getItem("luno.wunsch.aus")!=="1"; }catch(e){ return true; } };
  const st=()=>A&&A.store, getOffen=()=>(st()&&st().get("wunsch.offen",[]))||[], setOffen=v=>st()&&st().set("wunsch.offen",v);
  const norm=t=>" "+String(t||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()+" ";
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* Alles, was man sich wünschen kann (feste Liste): kleine Wünsche, Laden-Sachen bis Wunsch-Wert, grosse Wünsche */
  function catalog(gross){ const out=[];
    for(const w of C.klein||[]) out.push({id:"k:"+w.id,kind:"klein",n:L(w.de,w.en),e:w.e,keys:[...(w.stichwoerter.de||[]),...(w.stichwoerter.en||[])],price:0});
    for(const it of (A.shop?A.shop():[])){ const ks=(C.ladenStichwoerter||{})[it.id]||{}; out.push({id:"s:"+it.id,kind:"laden",n:it.n,e:it.e,price:it.price||0,owned:!!it.owned,keys:[it.n,...(ks.de||[]),...(ks.en||[])],shop:it}); }
    for(const w of C.gross||[]) out.push({id:"g:"+w.id,kind:"gross",n:L(w.de,w.en),e:w.e,keys:[...(w.stichwoerter.de||[]),...(w.stichwoerter.en||[])],price:1e9,onlyBig:true});
    return out; }
  function match(text,gross){ const t=norm(text); if(!t.trim()) return {none:true};
    const all=[...(C.alles&&C.alles.de||[]),...(C.alles&&C.alles.en||[])]; if(all.some(k=>t.includes(norm(k)))&&!catalog().some(c=>c.keys.some(k=>norm(k).trim().length>3&&t.includes(norm(k))))) return {alles:true};
    let best=null, bl=0; for(const c of catalog(gross)) for(const k of c.keys){ const nk=norm(k).trim(); if(nk.length<2) continue; const hit=t.includes(" "+nk+" ")||(nk.length>=4&&t.split(" ").some(w=>w.length>=4&&(w.startsWith(nk)||nk.startsWith(w)))); if(hit&&nk.length>bl){ best=c; bl=nk.length; } }
    return best?{item:best}:{none:true}; }
  const allowed=(c,gross)=>!(c.owned)&&(gross||(!c.onlyBig&&c.price<=C.wunschWert));
  function cards(gross){ const pool=catalog(gross).filter(c=>allowed(c,gross)); const pick=[]; const want=C.karten||3;
    const bigs=pool.filter(c=>gross&&(c.onlyBig||c.price>C.wunschWert)); if(gross&&bigs.length) pick.push(bigs[Math.floor(Math.random()*bigs.length)]);
    const shopPool=pool.filter(c=>c.kind==="laden"&&!pick.includes(c)); if(shopPool.length) pick.push(shopPool[Math.floor(Math.random()*shopPool.length)]);
    const rest=pool.filter(c=>!pick.includes(c)).sort(()=>Math.random()-.5); while(pick.length<want&&rest.length) pick.push(rest.shift()); return pick.slice(0,want); }

  /* ---------- Oberfläche ---------- */
  function style(){ if(document.getElementById("ws-style")) return; const s=document.createElement("style"); s.id="ws-style"; s.textContent=`
  .ws-ov{position:fixed;inset:0;z-index:95;background:radial-gradient(circle at 50% 40%,#3b2f9acc,#0b1640ee);display:flex;align-items:center;justify-content:center;font:800 1.1rem Nunito,system-ui,sans-serif;color:#fff;touch-action:manipulation}
  .ws-box{width:min(94vw,680px);text-align:center;padding:16px}
  .ws-star{font-size:clamp(5rem,18vw,9rem);line-height:1;filter:drop-shadow(0 0 24px #ffd36e);animation:wsPulse 1.2s ease-in-out infinite}
  @keyframes wsPulse{50%{transform:scale(1.12) rotate(8deg)}}
  .ws-t{font:900 clamp(1.5rem,5vw,2.4rem) Nunito,sans-serif;margin:6px 0 14px}
  .ws-mic{width:clamp(120px,26vw,170px);height:clamp(120px,26vw,170px);border-radius:50%;border:0;background:#ffd36e;box-shadow:0 8px 0 #c99a2e;font-size:clamp(3rem,9vw,4.4rem);cursor:pointer}
  .ws-mic.on{background:#5ee6c4;box-shadow:0 0 0 10px #5ee6c466;animation:wsPulse 1s infinite}
  .ws-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px}
  .ws-btn{border:0;border-radius:18px;padding:14px 20px;font:900 1.15rem Nunito,sans-serif;background:#efeaff;color:#2a2160;min-height:56px;cursor:pointer}.ws-btn.ja{background:#2fb84a;color:#fff}.ws-btn.nein{background:#e3263d;color:#fff}
  .ws-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:10px}
  .ws-card{border:4px solid #ffd36e;border-radius:22px;background:#fffdf5;color:#2a2160;padding:12px 8px;font:900 1.05rem Nunito,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}
  .ws-card .e{font-size:3rem;line-height:1.1}.ws-card small{font-weight:700;opacity:.7}
  .ws-heard{min-height:1.4em;opacity:.85;font-weight:700}
  .ws-list .ws-card{flex-direction:row;justify-content:center}`; document.head.append(s); }
  function ov(html){ style(); const d=document.createElement("div"); d.className="ws-ov"; d.innerHTML=`<div class="ws-box">${html}</div>`; document.body.append(d); d.addEventListener("pointerdown",e=>e.stopPropagation()); return d; }
  const say=t=>{ if(t&&A&&A.say) A.say(t); };

  /* Spracherkennung des Geräts, nur einmal kurz – Text wird nur mit den festen Listen verglichen und sofort verworfen */
  function listen(){ return new Promise(res=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR) return res(null); let r, done=false, alts=[]; const fin=v=>{ if(done) return; done=true; try{ r.abort(); }catch(e){} res(v); };
    try{ r=new SR(); }catch(e){ return res(null); } r.lang=EN()?"en-GB":"de-DE"; r.interimResults=false; r.maxAlternatives=5; r.continuous=false;
    r.onresult=e=>{ for(const x of e.results) for(const y of x) alts.push(y.transcript); fin(alts.join(" | ")); }; r.onerror=()=>fin(alts.length?alts.join(" | "):null); r.onend=()=>fin(alts.length?alts.join(" | "):null);
    try{ r.start(); }catch(e){ fin(null); } setTimeout(()=>fin(alts.length?alts.join(" | "):null),6000); }); }
  const canListen=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition)&&!(A&&A.noMic&&A.noMic());

  async function grant(c,gross){ A.grant(c.kind==="laden"?{type:"laden",id:c.shop.id}:{type:c.kind,id:c.id.slice(2)});
    if(A.sfx) A.sfx("win"); say(S("erfuellt")); A.banner&&A.banner("✨ "+c.e+" "+esc(c.n)+"<br><small>"+esc(S("erfuellt"))+"</small>",3.2); }

  /* Haupt-Ablauf eines Wunsches. Gibt true zurück, wenn eingelöst, false wenn aufgehoben («Später») */
  async function run(gross){ if(busy) return null; busy=true; await cfg(); A.pause&&A.pause(true);
    try{ return await new Promise(res=>{ let d=null; const close=v=>{ if(d) d.remove(); res(v); };
      const askConfirm=c=>{ d.querySelector(".ws-box").innerHTML=`<div class="ws-star">${c.e}</div><div class="ws-t">${esc(S("frage"))} ${esc(c.n)}?</div><div class="ws-row"><button class="ws-btn ja">✅ ${L("Ja","Yes")}</button><button class="ws-btn nein">❌ ${L("Nein","No")}</button></div>`;
        say(S("frage")+" "+c.n+"?"); d.querySelector(".ja").onclick=async()=>{ await grant(c,gross); close(true); }; d.querySelector(".nein").onclick=()=>showCards(); };
      const showCards=(why)=>{ const cs=cards(gross); d.querySelector(".ws-box").innerHTML=`<div class="ws-t">${esc(why||S("karten"))}</div><div class="ws-cards">${cs.map((c,i)=>`<button class="ws-card" data-i="${i}"><span class="e">${c.e}</span>${esc(c.n)}${c.kind==="laden"?`<small>${L("aus dem Laden","from the shop")}</small>`:""}</button>`).join("")}</div><div class="ws-row"><button class="ws-btn" data-later>⏳ ${L("Später","Later")}</button></div>`;
        say(why||S("karten")); d.querySelectorAll("[data-i]").forEach(b=>b.onclick=async()=>{ await grant(cs[+b.dataset.i],gross); close(true); }); d.querySelector("[data-later]").onclick=later; };
      const later=()=>{ const o=getOffen(); if(o.length>=(C.maxOffen||10)){ say(S("voll")); return; } o.push({g:!!gross,at:Date.now()}); setOffen(o); say(S("spaeter")); A.onOffen&&A.onOffen(o.length); close(false); };
      d=ov(`<div class="ws-star">${gross?"🌟":"⭐"}</div><div class="ws-t">${esc(gross?S("frei_gross"):S("frei"))}</div>
        ${canListen()?`<button class="ws-mic" aria-label="${L("Wunsch sagen","Say your wish")}">🎤</button><div class="ws-heard"></div>`:""}
        <div class="ws-row">${canListen()?`<button class="ws-btn" data-cards>🃏 ${L("Wunsch-Karten","Wish cards")}</button>`:""}<button class="ws-btn" data-later>⏳ ${L("Später","Later")}</button></div>`);
      d.querySelector("[data-later]").onclick=later;
      if(!canListen()){ say(gross?S("frei_gross"):S("frei")); setTimeout(()=>showCards(),900); return; }
      say((gross?S("frei_gross"):S("frei"))+" "+S("sag"));
      d.querySelector("[data-cards]").onclick=()=>showCards();
      const mic=d.querySelector(".ws-mic"); mic.onclick=async()=>{ if(mic.classList.contains("on")) return; A.stopSay&&A.stopSay(); mic.classList.add("on"); const heard=await listen(); mic.classList.remove("on");
        if(!heard){ showCards(S("nicht_verstanden")); return; } const m=match(heard,gross); /* Text wird nicht gespeichert */
        if(m.alles){ showCards(S("eine_sache")); return; } if(!m.item){ showCards(S("nicht_verstanden")); return; }
        if(m.item.owned){ showCards(S("schon")); return; } if(!gross&&(m.item.onlyBig||m.item.price>C.wunschWert)){ showCards(S("gross_noetig")); return; }
        askConfirm(m.item); }; }); }
    finally{ busy=false; A.pause&&A.pause(false); } }

  async function earn(kind){ if(!A||!on()) return false; await cfg(); return run(kind==="gross"); }
  /* «Meine Wünsche»: aufgehobene Wünsche einlösen */
  async function list(){ if(!A) return; await cfg(); const o=getOffen(); if(!o.length){ A.banner&&A.banner("⭐ "+L("Noch keine Wünsche gespart.","No saved wishes yet."),2.5); return; }
    const d=ov(`<div class="ws-t">⭐ ${L("Meine Wünsche","My wishes")} (${o.length}/${C.maxOffen||10})</div><div class="ws-cards ws-list">${o.map((w,i)=>`<button class="ws-card" data-i="${i}"><span class="e">${w.g?"🌟":"⭐"}</span>${w.g?L("Grosser Wunsch","Big wish"):L("Wunsch","Wish")}</button>`).join("")}</div><div class="ws-row"><button class="ws-btn" data-x>✕ ${L("Schliessen","Close")}</button></div>`);
    d.querySelector("[data-x]").onclick=()=>d.remove();
    d.querySelectorAll("[data-i]").forEach(b=>b.onclick=async()=>{ const i=+b.dataset.i, w=getOffen()[i]; d.remove(); if(!w) return; const oo=getOffen(); oo.splice(i,1); setOffen(oo); A.onOffen&&A.onOffen(oo.length); const r=await run(w.g); if(r===false){ /* wieder aufgehoben */ } }); }
  window.Wunsch={init:a=>{ A=a; cfg(); },earn,list,offen:()=>getOffen().length,on,match:(t,g)=>cfg().then(()=>match(t,g)),cards:g=>cfg().then(()=>cards(g)),get busy(){ return busy; }};
})();
