/* MynaLingua 1.0.4 – «Mein Wörter-Album»: Sticker sammeln (Motivation) und Wörter wiederholen (Lernen)
   • Jedes Wort, das das Kind einmal richtig gesagt hat, wird ein bunter Sticker. Wörter, die «sitzen», bekommen einen goldenen Rand und ⭐.
   • Antippen = Myna sagt das Wort (Studio-Stimme) – so wird beim Stöbern ganz nebenbei wiederholt.
   • Neuer Sticker: kurzer Hinweis im Spiel («📒 Neuer Sticker: 🐶 Hund»).
   Daten kommen aus dem Lernplan (js/lernplan.js) – nichts wird zusätzlich gespeichert. Knopf «📒 Album» im Startbild neben «Meine Figur». */
(function(){
  const $=s=>document.querySelector(s), T=s=>window.I18N?I18N.t(s):s, esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cap=w=>{ w=String(w||""); return w.charAt(0).toUpperCase()+w.slice(1); };
  const css=document.createElement("style"); css.textContent=`
  .albtn{position:absolute;right:calc(100% - 4px);top:42%;z-index:3;border:0;border-radius:18px;padding:8px 12px;font:900 .95rem Nunito,sans-serif;background:#5ee6c4;color:#123;box-shadow:0 4px 0 #2fb89a;cursor:pointer;white-space:nowrap}
  .albtn b{background:#fff;border-radius:10px;padding:0 6px;margin-left:4px}
  .albtn.re{right:auto!important;left:calc(100% - 4px);top:5%}
  .albtn.eng{right:calc(100% - 10px);padding:7px 9px;font-size:.9rem} .albtn.eng .w{display:none} .albtn.re.eng{left:calc(100% - 22px)}
  @media (max-width:480px){ .albtn{right:calc(100% - 10px);padding:7px 9px;font-size:.9rem} .albtn .w{display:none} }
  .al-ov{position:fixed;inset:0;z-index:8800;background:#0b1640ee;display:flex;align-items:flex-start;justify-content:center;padding:12px;font-family:Nunito,sans-serif;overflow:auto;-webkit-overflow-scrolling:touch}
  .al-box{background:#fffdf5;border-radius:26px;padding:14px 16px 18px;max-width:820px;width:100%;color:#2a2160;box-shadow:0 12px 40px #0008;position:relative}
  .al-box h2{margin:0 46px 2px 0;font:900 1.5rem Nunito,sans-serif}.al-sub{font:700 .9rem Nunito,sans-serif;color:#5a4fb0;margin-bottom:8px}
  .al-x{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;border:0;background:#ff5d73;color:#fff;font:900 1.2rem sans-serif;cursor:pointer}
  .al-bar{height:14px;border-radius:9px;background:#e6e2f5;overflow:hidden;margin:6px 0 12px}.al-bar i{display:block;height:100%;background:linear-gradient(90deg,#5ee6c4,#ffd36e);border-radius:9px}
  .al-th{font:900 1.05rem Nunito,sans-serif;margin:12px 0 6px;display:flex;align-items:center;gap:8px}.al-th small{font-weight:800;color:#5a4fb0;background:#eeeaff;border-radius:10px;padding:1px 8px}
  .al-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
  .al-st{border:3px solid #e6e2f5;border-radius:16px;background:#f4f2fb;padding:6px 4px 5px;text-align:center;font:800 .82rem Nunito,sans-serif;color:#b3add0;cursor:pointer;position:relative;min-height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}
  .al-st .e{font-size:2.1rem;line-height:1.15;filter:grayscale(1);opacity:.28}
  .al-st.da{background:#fff;border-color:#5ee6c4;color:#2a2160;box-shadow:0 3px 0 #2fb89a55}.al-st.da .e{filter:none;opacity:1}
  .al-st.gold{border-color:#ffc21c;background:linear-gradient(#fffbe6,#fff3c4);box-shadow:0 3px 0 #d9a93a88}.al-st.gold:after{content:"⭐";position:absolute;right:2px;top:0;font-size:.9rem}
  .al-st.hop{animation:alHop .45s ease}@keyframes alHop{40%{transform:translateY(-9px) scale(1.08)}}
  .al-st.satz{grid-column:span 2;font-size:.78rem}
  .al-toast{position:fixed;left:50%;top:calc(var(--sat,0px) + 96px);transform:translateX(-50%);z-index:8700;background:#fffdf5;color:#2a2160;border:4px solid #5ee6c4;border-radius:20px;padding:8px 16px;font:900 1.05rem Nunito,sans-serif;box-shadow:0 6px 0 #0004;pointer-events:none;white-space:nowrap;animation:alToast 2.8s ease forwards}
  @keyframes alToast{0%{opacity:0;transform:translate(-50%,-14px) scale(.8)}10%{opacity:1;transform:translate(-50%,0) scale(1.05)}16%{transform:translate(-50%,0) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-10px)}}`;
  document.head.append(css);
  const E=()=>((window.WL&&WL.LERNPLAN&&WL.LERNPLAN.eintraege)||[]).filter(e=>e.stufe>=1), TH=()=>(window.WL&&WL.LERNPLAN&&WL.LERNPLAN.themen)||[];
  const ok=id=>{ try{ const r=window.Lern&&Lern._state().w[id]; return r?(+r.ok||0):0; }catch(e){ return 0; } }, sitzt=id=>{ try{ return !!(window.Lern&&Lern.sitzt(id)); }catch(e){ return false; } };
  const zahl=()=>{ const w=E().filter(e=>!e.satz); return {da:w.filter(e=>ok(e.id)>0).length,alle:w.length}; };
  const sag=t=>{ try{ const m=window.__myna; if(m&&m.say) m.say(t); }catch(e){} };
  function open(){ if($(".al-ov")) return; const z=zahl(), alle=E(), d=document.createElement("div"); d.className="al-ov";
    const kachel=e=>`<button class="al-st${ok(e.id)>0?" da":""}${sitzt(e.id)?" gold":""}${e.satz?" satz":""}" data-id="${esc(e.id)}"><span class="e">${e.bild||"⭐"}</span>${esc(e.satz?e.w:cap(e.w))}</button>`;
    let h=`<div class="al-box"><button class="al-x" aria-label="${esc(T("Schliessen"))}">✕</button><h2>📒 ${esc(T("Mein Wörter-Album"))}</h2><div class="al-sub">${z.da} / ${z.alle} ${esc(T("Sticker"))} · ${esc(T("Tippe einen Sticker an – Myna sagt das Wort."))}</div><div class="al-bar"><i style="width:${z.alle?Math.round(z.da/z.alle*100):0}%"></i></div>`;
    for(const t of TH()){ const ws=alle.filter(e=>e.thema===t.id&&!e.satz); if(!ws.length) continue; h+=`<div class="al-th">${t.bild||""} ${esc(t.name)} <small>${ws.filter(e=>ok(e.id)>0).length}/${ws.length}</small></div><div class="al-grid">${ws.map(kachel).join("")}</div>`; }
    const sz=alle.filter(e=>e.satz); if(sz.length) h+=`<div class="al-th">💬 ${esc(T("Sätze"))} <small>${sz.filter(e=>ok(e.id)>0).length}/${sz.length}</small></div><div class="al-grid">${sz.map(kachel).join("")}</div>`;
    d.innerHTML=h+"</div>"; document.body.append(d);
    const zu=()=>{ d.remove(); try{ window.__myna&&window.__myna.stop&&window.__myna.stop(); }catch(e){} };
    d.querySelector(".al-x").onclick=zu; d.addEventListener("click",e=>{ if(e.target===d) zu(); const b=e.target.closest&&e.target.closest(".al-st"); if(!b) return; const en=alle.find(x=>x.id===b.dataset.id); if(!en) return; b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); sag(en.satz?en.w:cap(en.w)); });
    try{ window.Klang&&Klang.fx("hallo"); }catch(e){} }
  /* Knopf im Startbild (neben «Meine Figur») */
  /* Sichere Ränder links/rechts in px (iPhone quer: Dynamic Island), aus --sal/--sar der Seite */
  let RAND=null; const rand=()=>{ if(RAND&&RAND.w===innerWidth&&RAND.h===innerHeight) return RAND.v; try{ const d=document.createElement("div"); d.style.cssText="position:fixed;left:0;top:0;height:0;visibility:hidden;pointer-events:none;padding-left:var(--sal,0px);padding-right:var(--sar,0px)"; document.body.append(d); const c=getComputedStyle(d), v=[parseFloat(c.paddingLeft)||0,parseFloat(c.paddingRight)||0]; d.remove(); RAND={w:innerWidth,h:innerHeight,v}; return v; }catch(e){ return [0,0]; } };
  function knopf(){ const wrap=$(".kidwrap"); if(!wrap) return false; let b=$("#btn-album"); if(!b){ b=document.createElement("button"); b.className="albtn"; b.id="btn-album"; b.setAttribute("aria-label",T("Mein Wörter-Album")); b.onclick=e=>{ e.stopPropagation(); open(); }; wrap.append(b); }
    const z=zahl(), txt=`📒 <span class="w">${esc(T("Album"))}</span>`+(z.da?`<b>${z.da}</b>`:""); if(b.dataset.t!==txt){ b.dataset.t=txt; b.innerHTML=txt; }
    /* Platz: links neben der Figur; ist dort kein Platz (z. B. iPad hoch: Figur am linken Rand), rechts daneben */
    try{ const w=wrap.getBoundingClientRect(); if(w.width>0){ const [sl,sr]=rand(), L=w.left-sl, R=innerWidth-sr-w.right, quer=innerWidth>700&&innerHeight<=520;   /* Platz ohne die Bildschirm-Ränder (Notch, Dynamic Island) */
        if(!b.classList.contains("eng")) b.dataset.voll=b.offsetWidth||90; const voll=+b.dataset.voll||90; let re=false, eng=false;
        if(L>=voll+6){} else if(!quer&&R>=voll+6) re=true; else if(L>=46) eng=true; else if(R>=46){ re=true; eng=true; }
        b.classList.toggle("re",re); b.classList.toggle("eng",eng); } }catch(e){} return true; }
  let n=0; const iv=setInterval(()=>{ n++; try{ knopf(); }catch(e){} if(n>4000) clearInterval(iv); },1500); addEventListener("resize",()=>{ try{ knopf(); }catch(e){} });
  addEventListener("myna-progress",()=>{ try{ knopf(); }catch(e){} });
  /* Neuer Sticker: Hinweis, sobald ein Wort zum ersten Mal richtig gesagt wurde */
  function toast(e){ try{ document.querySelectorAll(".al-toast").forEach(x=>x.remove()); const d=document.createElement("div"); d.className="al-toast"; d.innerHTML=`📒 ${esc(T("Neuer Sticker"))}: ${e.bild||"⭐"} ${esc(e.satz?"💬":cap(e.w))}`; document.body.append(d); setTimeout(()=>d.remove(),2900); window.Klang&&Klang.fx("serie"); }catch(err){} }
  function haken(){ const L=window.Lern; if(!L||L.__album||typeof L.result!=="function") return !!(L&&L.__album); const alt=L.result; L.__album=1;
    L.result=function(id,richtig){ const vor=ok(id), r=alt.apply(this,arguments); try{ if(richtig&&vor===0&&ok(id)>0){ const e=L.eintrag&&L.eintrag(id); if(e&&e.stufe>=1) setTimeout(()=>toast(e),900); } }catch(err){} return r; }; return true; }
  if(!haken()){ let k=0; const h=setInterval(()=>{ if(haken()||++k>60) clearInterval(h); },500); }
  window.Album={open,zahl};
})();
