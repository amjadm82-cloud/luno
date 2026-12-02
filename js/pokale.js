/* MynaLingua – Pokale für alle Spiele (Gesamtauftrag 7.5)
   Stufen: Bronze 🥉, Silber 🥈, Gold 🥇 und der Myna-Pokal 🏆 (Gold in 3 verschiedenen Spielen).
   Ein Pokalregal pro Kind (Kinderprofil): im Profil («Meine Figur» → 🏆) und im Skateshop. Gespeichert lokal pro Profil (Elternkonto synchronisiert mit).
   Pokale.add(spiel, stufe) · Pokale.list() · Pokale.show() */
(function(){
  const EN=()=>((window.I18N&&I18N.lang)||"de")==="en", L=(de,en)=>EN()?en:de;
  const STUFEN={bronze:{e:"🥉",n:["Bronze","Bronze"],w:1},silber:{e:"🥈",n:["Silber","Silver"],w:2},gold:{e:"🥇",n:["Gold","Gold"],w:3},myna:{e:"🏆",n:["Myna-Pokal","Myna trophy"],w:4}};
  const SPIELE={rennen:["Autorennen","Car race"],rechnen:["Rechen-Rennen","Maths race"],fussball:["Fussball-Elfmeter","Penalty football"],duell:["Tier-Duell","Animal duel"],skate:["Skate-Strasse","Skate street"],bank:["Myna-Bank","Myna Bank"],auto:["Autohaus","Car shop"],lauf:["Myna-Lauf","Myna run"],myna:["Myna","Myna"]};
  const st=()=>window.__myna&&window.__myna.store, KEY=()=>"pokale"+((window.__myna&&window.__myna.PK)?window.__myna.PK():"");
  const list=()=>{ try{ return (st()?st().get(KEY(),[]):JSON.parse(localStorage.getItem("luno."+KEY())||"[]"))||[]; }catch(e){ return []; } };
  const save=v=>{ try{ if(st()) st().set(KEY(),v); else localStorage.setItem("luno."+KEY(),JSON.stringify(v)); }catch(e){} };
  function add(spiel,stufe){ if(!STUFEN[stufe]) stufe="bronze"; const l=list(); l.push({s:spiel,p:stufe,at:Date.now()});
    /* Myna-Pokal: Gold in 3 verschiedenen Spielen (einmal pro 3 Spiele) */
    const golds=new Set(l.filter(x=>x.p==="gold").map(x=>x.s)), mynas=l.filter(x=>x.p==="myna").length; if(golds.size>=3*(mynas+1)) l.push({s:"myna",p:"myna",at:Date.now()});
    save(l.slice(-300)); toast(stufe,spiel); return l; }
  function toast(stufe,spiel){ const d=document.createElement("div"); d.className="pk-toast"; d.innerHTML=`<span>${STUFEN[stufe].e}</span><b>${L(STUFEN[stufe].n[0],STUFEN[stufe].n[1])}</b><small>${L(...(SPIELE[spiel]||[spiel,spiel]))}</small>`; css(); document.body.append(d); setTimeout(()=>d.classList.add("on"),20); setTimeout(()=>{ d.classList.remove("on"); setTimeout(()=>d.remove(),500); },2600); }
  function css(){ if(document.getElementById("pk-css")) return; const s=document.createElement("style"); s.id="pk-css"; s.textContent=`
  .pk-toast{position:fixed;left:50%;top:18%;transform:translate(-50%,-30px) scale(.8);opacity:0;transition:all .35s;z-index:9000;background:#fffdf5;border:4px solid #ffd36e;border-radius:26px;padding:10px 22px;display:flex;flex-direction:column;align-items:center;font-family:Nunito,sans-serif;color:#2a2160;box-shadow:0 10px 30px #0006;pointer-events:none}
  .pk-toast.on{opacity:1;transform:translate(-50%,0) scale(1)}.pk-toast span{font-size:4rem;line-height:1.1;animation:pkspin 1s ease}.pk-toast b{font-size:1.4rem}@keyframes pkspin{0%{transform:rotateY(180deg) scale(.4)}100%{transform:none}}
  .pk-ov{position:fixed;inset:0;z-index:8800;background:#0b1640ee;display:flex;align-items:center;justify-content:center;padding:14px;font-family:Nunito,sans-serif}
  .pk-box{background:linear-gradient(#5a3a22,#3e2716);border-radius:28px;padding:16px;max-width:760px;width:100%;max-height:92vh;overflow:auto;color:#fff;box-shadow:0 12px 40px #0008;position:relative}
  .pk-box h2{margin:2px 0 10px;font:900 1.6rem Nunito,sans-serif;text-align:center}.pk-x{position:absolute;right:12px;top:10px;border:0;border-radius:50%;width:44px;height:44px;font-size:1.3rem;background:#ff4d6d;color:#fff}
  .pk-sum{display:flex;justify-content:center;gap:16px;font:900 1.3rem Nunito,sans-serif;margin-bottom:10px}
  .pk-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;background:#2a1a0e;border-radius:18px;padding:10px;border-bottom:10px solid #7a5232}
  .pk-it{background:#ffffff14;border-radius:14px;padding:6px 2px;text-align:center;font-size:2.6rem;line-height:1.1}.pk-it small{display:block;font:800 .72rem Nunito,sans-serif;opacity:.85}
  .pk-empty{text-align:center;font:800 1.1rem Nunito,sans-serif;opacity:.85;padding:20px}`; document.head.append(s); }
  function show(){ css(); const l=list(), cnt=k=>l.filter(x=>x.p===k).length; const d=document.createElement("div"); d.className="pk-ov";
    d.innerHTML=`<div class="pk-box"><button class="pk-x" aria-label="${L("Schliessen","Close")}">✕</button><h2>🏆 ${L("Mein Pokalregal","My trophy shelf")}</h2><div class="pk-sum">${["myna","gold","silber","bronze"].map(k=>`<span>${STUFEN[k].e} ${cnt(k)}</span>`).join("")}</div>
      ${l.length?`<div class="pk-shelf">${l.slice().reverse().map(x=>`<div class="pk-it">${STUFEN[x.p].e}<small>${L(...(SPIELE[x.s]||[x.s,x.s]))}</small></div>`).join("")}</div>`:`<div class="pk-empty">${L("Noch keine Pokale – spiel ein Rennen, Fussball oder das Tier-Duell!","No trophies yet – play a race, football or the animal duel!")}</div>`}</div>`;
    document.body.append(d); d.querySelector(".pk-x").onclick=()=>d.remove(); d.onclick=e=>{ if(e.target===d) d.remove(); }; return d; }
  window.Pokale={add,list,show,STUFEN,SPIELE};
})();
