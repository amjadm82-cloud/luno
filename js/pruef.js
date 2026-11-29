/* MynaLingua – Prüf-Aufgabe statt Selbstbestätigung (wenn kein Mikrofon verfügbar ist).
   Punkte gibt es nur, wenn das Kind die Aufgabe richtig löst:
   - Laut/Buchstabe: Myna sagt den Laut → richtigen Buchstaben antippen (aus 3)
   - Wort mit Bild:  Wort hören und lesen → richtiges Bild antippen (aus 3)
   - Satz oder Wort ohne Bild: Wörter bzw. Buchstaben in der richtigen Reihenfolge antippen
   Pruef.ask({root,t,say,onMic}) → Promise<true|false>  (false nach 2 Fehlversuchen) */
(function(){
  const T=s=>window.I18N?I18N.t(s):s;
  const css=document.createElement("style"); css.textContent=`
  .pf-ov{position:fixed;inset:0;z-index:8000;background:#0b1640cc;display:flex;align-items:center;justify-content:center;padding:14px;font-family:Nunito,system-ui,sans-serif}
  .pf-box{background:#fffdf5;border-radius:28px;padding:18px 18px 16px;max-width:620px;width:100%;text-align:center;color:#2a2160;box-shadow:0 12px 40px #0007}
  .pf-q{font:900 1.35rem Nunito,sans-serif;margin:2px 0 8px}.pf-w{font:900 2.6rem Nunito,sans-serif;margin:4px 0 10px;letter-spacing:1px}.pf-w.sent{font-size:1.7rem}
  .pf-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:8px 0}
  .pf-c{min-width:110px;min-height:110px;border:5px solid #e6e1ff;border-radius:26px;background:#fff;font:900 3.4rem Nunito,sans-serif;color:#2a2160;cursor:pointer;touch-action:manipulation}
  .pf-c.l{font-size:3.8rem}.pf-c.ok{border-color:#2fbf71;background:#e9fff2}.pf-c.no{border-color:#ff4d6d;background:#ffe9ee;animation:pfShake .35s}
  .pf-t{min-width:64px;min-height:64px;padding:6px 14px;border:4px solid #e6e1ff;border-radius:18px;background:#fff;font:900 1.7rem Nunito,sans-serif;color:#2a2160;cursor:pointer;touch-action:manipulation}
  .pf-t.used{visibility:hidden}.pf-t.no{border-color:#ff4d6d;animation:pfShake .35s}
  .pf-built{min-height:64px;border-bottom:4px dashed #c9c1ff;margin:6px auto 10px;font:900 1.9rem Nunito,sans-serif;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}
  .pf-fb{min-height:1.6em;font:800 1.15rem Nunito,sans-serif}.pf-fb.bad{color:#d7263d}.pf-fb.good{color:#1c9b57}
  .pf-bt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px}.pf-bt button{border:0;border-radius:16px;padding:10px 16px;font:900 1rem Nunito,sans-serif;background:#efeaff;color:#2a2160;cursor:pointer}
  @keyframes pfShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
  document.head.append(css);
  const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const LETTERS="ABDEFGHIKLMNOPRSTUWZ".split("");
  function picPool(){ const LP=(window.WL&&WL.LERNPLAN&&WL.LERNPLAN.eintraege)||[]; let p=LP.filter(e=>e.bild&&e.bild!=="🔤"&&!e.satz&&e.stufe>=1).map(e=>({w:e.w,e:e.bild}));
    if(p.length<6&&window.RG_WORDS) p=p.concat(RG_WORDS.map(([w,e])=>({w,e}))); return p; }
  function ask(o){ return new Promise(res=>{
    const t=o.t||{}, say=o.say||(()=>{}), root=o.root||document.body, text=String(t.text||"");
    const ov=document.createElement("div"); ov.className="pf-ov"; ov.innerHTML='<div class="pf-box"></div>'; const box=ov.firstChild; root.append(ov);
    let fails=0, done=false; const MAXF=o.maxFails||2;
    const finish=ok=>{ if(done) return; done=true; setTimeout(()=>{ ov.remove(); res(ok); },ok?900:1300); };
    const fbk=(el,txt,cls)=>{ el.textContent=txt; el.className="pf-fb "+(cls||""); };
    const buttons=extra=>'<div class="pf-fb"></div><div class="pf-bt"><button data-hear>🔊 '+T("Nochmal hören")+'</button>'+(o.onMic?'<button data-mic>🎤 '+T("Mit Mikrofon")+'</button>':"")+(extra||"")+'</div>';
    const wire=hearTxt=>{ box.querySelector("[data-hear]").onclick=e=>{ e.stopPropagation(); say(hearTxt); }; const m=box.querySelector("[data-mic]"); if(m) m.onclick=e=>{ e.stopPropagation(); if(done) return; done=true; ov.remove(); res(null); o.onMic(); }; };
    const wrong=(fb,btn)=>{ fails++; if(btn){ btn.classList.add("no"); setTimeout(()=>btn.classList.remove("no"),400); }
      if(fails>=MAXF){ fbk(fb,"👍 "+T("Gut probiert! Das üben wir später nochmal."),"good"); say(T("Gut probiert! Das üben wir später nochmal.")); finish(false); return true; }
      fbk(fb,"🙂 "+T("Nochmal versuchen!"),"bad"); say(T("Nochmal versuchen!")); return false; };
    const right=fb=>{ fbk(fb,"⭐ "+T("Richtig!"),"good"); finish(true); };
    if(t.letter){ /* Laut hören → Buchstaben wählen */
      const L=text.toUpperCase(), opts=shuffle([L,...shuffle(LETTERS.filter(x=>x!==L)).slice(0,2)]), hear=o.sound||text;
      box.innerHTML='<div class="pf-q">👂 '+T("Welcher Buchstabe ist das?")+'</div><div class="pf-row">'+opts.map(x=>'<button class="pf-c l" data-v="'+x+'">'+x+x.toLowerCase()+'</button>').join("")+'</div>'+buttons();
      wire(hear); say(hear); const fb=box.querySelector(".pf-fb");
      box.querySelectorAll("[data-v]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(done) return; if(b.dataset.v===L){ b.classList.add("ok"); right(fb); } else wrong(fb,b); });
      return; }
    const pool=picPool(), hasPic=!t.sentence&&t.emoji&&t.emoji!=="🔤"&&pool.length>=3;
    if(hasPic){ /* Wort hören und lesen → Bild wählen */
      const others=shuffle(pool.filter(p=>p.e!==t.emoji&&p.w.toLowerCase()!==text.toLowerCase())).slice(0,2), opts=shuffle([{w:text,e:t.emoji},...others]);
      box.innerHTML='<div class="pf-q">🖼️ '+T("Welches Bild passt?")+'</div><div class="pf-w">'+text+'</div><div class="pf-row">'+opts.map((p,i)=>'<button class="pf-c" data-i="'+i+'">'+p.e+'</button>').join("")+'</div>'+buttons();
      wire(text); say(text); const fb=box.querySelector(".pf-fb");
      box.querySelectorAll("[data-i]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(done) return; if(opts[+b.dataset.i].e===t.emoji){ b.classList.add("ok"); right(fb); } else wrong(fb,b); });
      return; }
    /* Satz bzw. Wort ohne Bild: Teile in der richtigen Reihenfolge antippen */
    const parts=t.sentence||/\s/.test(text)?text.replace(/[.!?,]/g,"").split(/\s+/).filter(Boolean):[...text.replace(/\s/g,"")];
    let idx=0; const order=shuffle(parts.map((p,i)=>({p,i}))); const MAXT=Math.max(3,MAXF+1); let tf=0;
    box.innerHTML='<div class="pf-q">🧩 '+T(t.sentence?"Lege den Satz in der richtigen Reihenfolge!":"Lege das Wort in der richtigen Reihenfolge!")+'</div><div class="pf-w'+(t.sentence?" sent":"")+'" style="opacity:.35">'+text+'</div><div class="pf-built"></div><div class="pf-row">'+order.map((x,k)=>'<button class="pf-t" data-k="'+k+'">'+x.p+'</button>').join("")+'</div>'+buttons();
    wire(text); say(text); const fb=box.querySelector(".pf-fb"), built=box.querySelector(".pf-built");
    box.querySelectorAll("[data-k]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(done) return; const x=order[+b.dataset.k];
      if(x.p.toLowerCase()===parts[idx].toLowerCase()){ b.classList.add("used"); const s=document.createElement("span"); s.textContent=x.p; built.append(s); idx++; fbk(fb,"");
        if(idx>=parts.length) right(fb); }
      else { tf++; b.classList.add("no"); setTimeout(()=>b.classList.remove("no"),400); if(tf>=MAXT){ fails=MAXF-1; wrong(fb,null); } else { fbk(fb,"🙂 "+T("Nochmal versuchen!"),"bad"); } } });
  }); }
  window.Pruef={ask};
})();
