/* MynaLingua – «Meine Figur»: Figur wählen und anpassen (pro Kinderprofil), Extras mit Mond-Talern (nur Spielgeld).
   Zeigt die gewählte Figur auch im Startbildschirm (Bild statt der gezeichneten Figur). */
(function(){
  const $=s=>document.querySelector(s), T=s=>window.I18N?I18N.t(s):s, esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const SHIRTS=[0xd7263d,0x1f7ae0,0x2fb86f,0x7b3fe4,0xff8a1c,0xffd23f,0xff5fa2,0x2b2d42,0xf2f4fa,0x2fb8a0];
  const SHOES=[0x1b1b2e,0xf2f2f2,0xff4d6d,0x1f7ae0,0xffd23f,0x2fb86f];
  const hex=n=>"#"+(n>>>0).toString(16).padStart(6,"0");
  function three(){ if(window.THREE) return Promise.resolve(true); if(window.__threeP) return window.__threeP;
    return window.__threeP=new Promise(r=>{ const s=document.createElement("script"); s.src="vendor/three.min.js"; s.onload=()=>r(true); s.onerror=()=>r(false); document.head.append(s); }); }
  /* Höhe der Bühne als CSS-Wert (--buehne): im Querformat wird die Figur nie höher als der freie Platz */
  try{ const st=document.getElementById("stage"); if(st){ const setB=()=>{ try{ st.style.setProperty("--buehne",Math.max(90,st.clientHeight-12)+"px"); }catch(e){} };   /* 12 px Luft für das sanfte Schweben der Figur */
      setB(); try{ new ResizeObserver(setB).observe(st); }catch(e){ addEventListener("resize",setB); } addEventListener("orientationchange",()=>setTimeout(setB,300)); } }catch(e){}
  const css=document.createElement("style"); css.textContent=`
  .figbtn{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);z-index:3;border:0;border-radius:18px;padding:8px 16px;font:900 1rem Nunito,sans-serif;background:#ffd36e;color:#2a2160;box-shadow:0 4px 0 #d9a93a;cursor:pointer;white-space:nowrap}
  .kidwrap{position:relative;order:1;flex:none;display:flex;flex-direction:column;align-items:center}
  img.kid3d{height:clamp(220px,52vh,440px);width:auto;max-width:45vw;animation:float 4s ease-in-out infinite;filter:drop-shadow(0 0 30px #ffd36e55);cursor:pointer}
  @media(max-width:600px){img.kid3d{height:min(36vh,300px);max-width:60vw}}
  /* 1.0.4 – Startbildschirm passt auf jedes Gerät.
     Handy hochkant: die Sprechblase wird nie gequetscht (der Text lief sonst über die Figur), die Figur passt sich dem freien Platz an,
     «Meine Figur» und das Album bleiben sichtbar; auf kleinen Handys (iPhone SE) sind Spiele-Knöpfe und Mikrofon etwas kompakter. */
  @media(max-width:700px) and (min-height:521px){
    .stage:not(.drawing)>.bubble{flex-shrink:0;font-size:clamp(1rem,4.3vw,1.15rem);line-height:1.3;padding:11px 16px;border-radius:22px}
    .stage:not(.drawing)>.kidwrap{flex:1 1 0;min-height:104px;max-height:min(36vh,300px)}
    .stage:not(.drawing)>.kidwrap>img.kid3d{flex:1 1 0;min-height:0;height:auto;max-height:none;width:auto;max-width:60vw;object-fit:contain}
    .stage:not(.drawing)>.kid{flex:1 1 0;min-height:104px;height:auto;max-height:clamp(170px,34vh,300px)} .stage:not(.drawing)>.kidwrap>.kid{flex:1 1 0;min-height:0;height:auto;max-height:none}   /* gezeichnete Ersatz-Figur (ohne 3D) genauso */
  }
  @media(max-width:430px){ #home-games{gap:10px 8px} #home-games .choice{padding:8px 12px;gap:8px} }   /* schmale Handys: weiterhin zwei Spiele pro Zeile (auch mit den längeren englischen Namen) */
  @media(max-width:700px) and (min-height:521px) and (max-height:700px){ #home-games .choice{min-height:48px;padding:6px 12px} .controls .mic{width:78px;height:78px} }
  /* Querformat: die Figur ist nie höher als die Bühne – sonst lag sie auf dem Handy quer über Kopfzeile und Spiele-Knöpfen.
     --buehne (freie Höhe der Bühne in px) setzt das Skript unten; ohne den Wert bleibt alles wie bisher. */
  @media(min-width:701px),(max-height:520px){ img.kid3d,.stage:not(.drawing)>.kid,.stage:not(.drawing)>.kidwrap>.kid{max-height:var(--buehne,100vh)} }
  /* Handy quer (niedriger Bildschirm): Mikrofon neben den Spiele-Knöpfen, kleinere Sprechblase – so bleibt Platz für die Figur */
  @media(max-height:520px) and (min-width:560px){
    .controls{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:14px;row-gap:6px}
    .controls>.choices{grid-column:1} .controls>.row{grid-column:2;grid-row:1 / span 2;width:auto} .controls>.note{grid-column:1 / -1;justify-self:center;min-height:0}
    .stage:not(.drawing)>.bubble{font-size:1rem;line-height:1.3;padding:10px 16px}
    .figbtn{padding:5px 12px;font-size:.9rem}
    #home-games .choice{min-height:44px;padding:5px 12px;gap:8px} #home-games{gap:8px}
  }
  /* kleines Handy quer (z. B. iPhone SE, 667 px breit): auch hier Figur links, Sprechblase rechts */
  @media(max-height:520px) and (min-width:560px) and (max-width:700px){
    .stage:not(.drawing){flex-direction:row;justify-content:center;overflow:visible}
    .stage:not(.drawing)>.bubble{order:2}
    .stage:not(.drawing)>.bubble::after{left:-14px;top:50%;bottom:auto;margin-left:0;margin-top:-14px;border:14px solid transparent;border-right-color:var(--card);border-left:0}
    img.kid3d{height:clamp(220px,52vh,440px);max-width:45vw}
  }
  .happy img.kid3d{animation:hop .5s ease 2}.talking img.kid3d{animation:figTalk .5s ease-in-out infinite}@keyframes figTalk{50%{transform:translateY(-4px) rotate(-1deg)}}
  .mf-ov{position:fixed;inset:0;z-index:8500;background:#0b1640ee;display:flex;align-items:stretch;justify-content:center;padding:10px;font-family:Nunito,system-ui,sans-serif;color:#2a2160}
  .mf-box{position:relative;background:#fffdf5;border-radius:26px;width:100%;max-width:1100px;display:grid;grid-template-columns:minmax(260px,40%) 1fr;overflow:hidden}
  @media(max-width:760px){.mf-box{grid-template-columns:1fr;grid-template-rows:42vh 1fr}}
  .mf-prev{background:radial-gradient(circle at 50% 40%,#e9f6ff,#bfe3ff 60%,#9fd0f5);position:relative;display:flex;align-items:center;justify-content:center;min-height:0}
  .mf-prev canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}
  .mf-name{position:absolute;bottom:10px;left:0;right:0;text-align:center;font:900 1.3rem Nunito,sans-serif;color:#2a2160;text-shadow:0 2px 0 #fff}
  .mf-opts{overflow:auto;padding:16px 18px 20px}.mf-opts h2{margin:0 50px 6px 0;font:900 1.6rem Nunito,sans-serif}.mf-opts h3{margin:14px 0 6px;font:900 1.05rem Nunito,sans-serif}
  .mf-x{position:absolute;top:10px;right:10px;width:48px;height:48px;border-radius:50%;border:0;background:#ff4d6d;color:#fff;font:900 1.4rem sans-serif;z-index:2;cursor:pointer}
  .mf-gender{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 10px}.mf-g{position:relative;border:5px solid #e6e1ff;border-radius:22px;background:linear-gradient(#e9f6ff,#cfe9ff);padding:4px;cursor:pointer}.mf-g img{width:100%;height:170px;object-fit:contain;display:block}.mf-g span{position:absolute;left:8px;top:6px;font-size:2rem}.mf-g.on{border-color:#5ee6c4;box-shadow:0 0 0 3px #5ee6c4}
  .mf-figs{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
  .mf-fig{border:4px solid #e6e1ff;background:#fff;border-radius:18px;padding:4px 2px 6px;font:900 .82rem Nunito,sans-serif;color:#2a2160;cursor:pointer;text-align:center}
  .mf-fig img{width:100%;height:96px;object-fit:contain;display:block}.mf-fig.on{border-color:#5ee6c4;background:#f0fffa}
  .mf-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .mf-sw{width:44px;height:44px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 2px #e6e1ff;cursor:pointer}.mf-sw.on{box-shadow:0 0 0 4px #5ee6c4}
  .mf-b{border:3px solid #e6e1ff;background:#fff;border-radius:14px;padding:8px 12px;font:800 .95rem Nunito,sans-serif;color:#2a2160;cursor:pointer}.mf-b.on{border-color:#5ee6c4;background:#f0fffa}
  .mf-in{background:#fff;color:#2a2160;font:800 1.05rem Nunito,sans-serif;padding:8px 10px;border-radius:12px;border:3px solid #e6e1ff;width:150px}
  .mf-num{display:flex;align-items:center;gap:6px}.mf-num button{width:44px;height:44px;border-radius:12px;border:0;background:#efeaff;color:#2a2160;font:900 1.3rem sans-serif;cursor:pointer}.mf-num b{min-width:44px;text-align:center;font:900 1.4rem Nunito,sans-serif}
  .mf-ex{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.mf-e{border:3px solid #e6e1ff;border-radius:16px;padding:8px 10px;background:#fff;display:flex;flex-direction:column;gap:4px;align-items:flex-start}
  .mf-e .t{font:900 1rem Nunito,sans-serif}.mf-e button{border:0;border-radius:12px;padding:7px 10px;font:900 .9rem Nunito,sans-serif;cursor:pointer;background:#ffd36e;color:#2a2160}.mf-e button.on{background:#5ee6c4}.mf-e button.off{background:#efeaff}.mf-e button:disabled{opacity:.5}
  .mf-tal{display:inline-block;background:#fff4d6;border-radius:12px;padding:4px 10px;font:900 1rem Nunito,sans-serif}
  .mf-ok{margin-top:16px;width:100%;border:0;border-radius:18px;padding:14px;font:900 1.2rem Nunito,sans-serif;background:#5ee6c4;color:#2a2160;box-shadow:0 4px 0 #2fb89a;cursor:pointer}
  .mf-hint{font:700 .85rem Nunito,sans-serif;color:#5b5490}`;
  document.head.append(css);

  /* ---------- Startbildschirm: Bild der eigenen Figur ---------- */
  async function homePic(){ const svg=$("#kid"); if(!svg||!window.Figur) return; if(!(await three())) return;
    let wrap=$(".kidwrap"); if(!wrap){ wrap=document.createElement("div"); wrap.className="kidwrap"; svg.parentNode.insertBefore(wrap,svg); wrap.append(svg);
      const img=document.createElement("img"); img.className="kid3d"; img.id="kid3d"; img.alt=T("Meine Figur mit Myna auf der Schulter"); img.hidden=true; wrap.append(img);
      img.onclick=()=>svg.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      const b=document.createElement("button"); b.className="figbtn"; b.id="btn-fig"; b.textContent="👕 "+T("Meine Figur"); b.onclick=e=>{ e.stopPropagation(); open(); }; wrap.append(b); }
    const c=Figur.load(); const url=Figur.snapshot(c,420,640,{pose:"wave",ball:/fussball/.test(Figur.full(c).fig),ry:-.25});
    const img=$("#kid3d"); if(url){ img.src=url; img.hidden=false; svg.style.display="none"; } }

  /* ---------- Dialog «Meine Figur» ---------- */
  let R=null;
  async function open(){ if(!(await three())) return; const T3=window.THREE; let c=Figur.load(); const F=Figur.FIGS;
    if(!c.name&&window.MynaFamily&&MynaFamily.active){ try{ const p=MynaFamily.active(); if(p&&p.name) c.name=p.name.slice(0,10); }catch(e){} }
    const d=document.createElement("div"); d.className="mf-ov"; d.innerHTML=`<div class="mf-box"><button class="mf-x" aria-label="${esc(T("Schliessen"))}">✕</button><div class="mf-prev"><canvas></canvas><div class="mf-name"></div></div><div class="mf-opts"></div></div>`;
    document.body.append(d); const cv=d.querySelector("canvas"), opts=d.querySelector(".mf-opts");
    /* Live-Vorschau */
    if(!R){ R=new T3.WebGLRenderer({canvas:document.createElement("canvas"),antialias:true,alpha:true}); }
    const prev=d.querySelector(".mf-prev"); prev.replaceChild(R.domElement,cv); const can=R.domElement;
    const sc=new T3.Scene(); sc.add(new T3.HemisphereLight(0xffffff,0x8a7aa0,.75)); const dl=new T3.DirectionalLight(0xffffff,.85); dl.position.set(2,4,5); sc.add(dl); const dl2=new T3.DirectionalLight(0xbfd8ff,.35); dl2.position.set(-3,2,-2); sc.add(dl2);
    const floor=new T3.Mesh(new T3.CircleGeometry(.8,40),new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.12})); floor.rotation.x=-Math.PI/2; floor.position.y=.002; sc.add(floor);
    const cam=new T3.PerspectiveCamera(26,1,.1,50); let fig=null, myn=null, rot=-.3, drag=null, t0=performance.now(), on=true;
    const rebuild=()=>{ if(fig){ sc.remove(fig.g); fig.g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); } fig=Figur.build(T3,c); sc.add(fig.g);
      myn=new T3.Group(); fig.g.add(myn); buildMyna(T3,myn,fig.anchor); d.querySelector(".mf-name").textContent=(c.name||"")+(c.fig==="fussball"?"  #"+(c.nr==null?10:c.nr):""); };
    const size=()=>{ const r=prev.getBoundingClientRect(); R.setPixelRatio(Math.min(2,devicePixelRatio)); R.setSize(r.width,r.height,false); can.style.width=r.width+"px"; can.style.height=r.height+"px"; cam.aspect=r.width/r.height; cam.updateProjectionMatrix();
      const h=2.25; cam.position.set(0,1.05,h/2/Math.tan(cam.fov*Math.PI/360)*1.12*Math.max(1,1/cam.aspect*.62)); cam.lookAt(0,1.02,0); };
    can.onpointerdown=e=>{ drag={x:e.clientX,r:rot}; can.setPointerCapture(e.pointerId); }; can.onpointermove=e=>{ if(drag) rot=drag.r+(e.clientX-drag.x)/80; }; can.onpointerup=()=>drag=null;
    let last=performance.now(); const loop=()=>{ if(!on) return; const now=performance.now(), dt=Math.min(.05,(now-last)/1000); last=now; const tt=(now-t0)/1000;
      if(fig){ if(!drag) rot+=Math.sin(tt*.6)*.003; fig.g.rotation.y=rot; const w=(tt%5)<1.6; fig.J.shL.rotation.z+=((w?-2.6:-.12)-fig.J.shL.rotation.z)*Math.min(1,dt*6); fig.J.elL.rotation.z=w?Math.sin(tt*10)*.35:0;
        Figur.tick(fig,dt,{}); if(myn&&myn.children[0]) myn.children[0].rotation.x=Math.sin(tt*3)*.08; }
      R.render(sc,cam); requestAnimationFrame(loop); };
    /* Optionen */
    const ownedN=()=>Object.keys(c.owned||{}).length;
    const render=()=>{ const tal=Figur.taler(), cur=Figur.full(c);
      opts.innerHTML=`<h2>👕 ${T("Meine Figur")} <button class="mf-pk" data-pokale style="float:right;border:0;border-radius:14px;background:#ffd36e;font:900 1rem Nunito,sans-serif;padding:6px 12px;cursor:pointer">🏆 ${T("Pokale")}</button></h2><p class="mf-hint">${T("Wähle deine Figur und mach sie zu deiner eigenen! Myna sitzt immer auf deiner Schulter.")}</p>
      <div class="mf-gender">${["b","m"].map(gg=>`<button class="mf-g${cur.g===gg?" on":""}" data-g="${gg}" aria-label="${gg==="b"?esc(T("Junge")):esc(T("Mädchen"))}"><img alt="" src="${Figur.snapshot({fig:Figur.LIST(gg)[0]},220,300,{myna:false,ry:-.25,pose:"wave"})||""}"><span>${gg==="b"?"👦":"👧"}</span></button>`).join("")}</div>
      <div class="mf-figs">${Figur.LIST(cur.g).map(k=>`<button class="mf-fig${c.fig===k?" on":""}" data-fig="${k}"><img alt="" src="${Figur.snapshot({fig:k},160,190,{head:false,myna:false,ry:-.3})||""}">${F[k].e} ${esc(T(F[k].n))}</button>`).join("")}</div>
      <h3>🙂 ${T("Hautfarbe")}</h3><div class="mf-row">${Figur.SKINS.map((h,i)=>`<button class="mf-sw${cur.skin===i?" on":""}" data-skin="${i}" style="background:${hex(h)}" aria-label="${i+1}"></button>`).join("")}</div>
      <h3>💇 ${T("Frisur")}</h3><div class="mf-row">${(cur.g==="b"?Figur.HAIRS_B:Figur.HAIRS_M).map(([k,n])=>`<button class="mf-b${cur.hair===k?" on":""}" data-hair="${k}">${esc(T(n))}</button>`).join("")}</div>
      <div class="mf-row" style="margin-top:6px">${Figur.HAIRC.map((h,i)=>`<button class="mf-sw${cur.hc===i?" on":""}" data-hc="${i}" style="background:${hex(h)}"></button>`).join("")}</div>
      <h3>👕 ${T("Kleiderfarbe")}</h3><div class="mf-row">${SHIRTS.map(h=>`<button class="mf-sw${cur.shirt===h?" on":""}" data-shirt="${h}" style="background:${hex(h)}"></button>`).join("")}</div>
      <h3>👟 ${T("Schuhe")}</h3><div class="mf-row">${SHOES.map(h=>`<button class="mf-sw${cur.shoes===h?" on":""}" data-shoes="${h}" style="background:${hex(h)}"></button>`).join("")}</div>
      <h3>🧢 ${T("Mütze")}</h3><div class="mf-row"><button class="mf-b${cur.cap?" on":""}" data-cap="1">${T("Mit Mütze")}</button><button class="mf-b${!cur.cap?" on":""}" data-cap="0">${T("Ohne Mütze")}</button></div>
      <h3>🔢 ${T("Nummer und Name")}</h3><div class="mf-row"><div class="mf-num"><button data-nr="-1">−</button><b>${c.nr==null?10:c.nr}</b><button data-nr="1">+</button></div>
        <input class="mf-in" data-name maxlength="10" value="${esc(c.name||"")}" placeholder="${esc(T("Name"))}" autocomplete="off"></div>
      <h3>✨ ${T("Extras")} <span class="mf-tal">🪙 ${tal} ${T("Mond-Taler")}</span></h3>
      <div class="mf-ex">${Object.entries(Figur.EXTRAS).map(([k,e])=>{ const own=c.owned&&c.owned[k], isOn=c.on&&c.on[k];
        return `<div class="mf-e"><span class="t">${e.e} ${esc(T(e.n))}</span>${own?`<button class="${isOn?"on":"off"}" data-tog="${k}">${isOn?"✅ "+T("Eingeschaltet"):T("Ausgeschaltet")}</button>`:`<button data-buy="${k}" ${tal<e.preis?"disabled":""}>🪙 ${e.preis} ${T("freischalten")}</button>`}</div>`; }).join("")}</div>
      <p class="mf-hint">${T("Mond-Taler verdienst du in der Block-Welt, wenn du Wörter richtig sagst. Sie sind nur Spielgeld.")}</p>
      <button class="mf-ok">✅ ${T("Fertig")}</button>`;
      const set=(k,v)=>{ c[k]=v; Figur.save(c); rebuild(); render(); };
      opts.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ const gg=b.dataset.g; if(Figur.full(c).g===gg) return; const keep={nr:c.nr,name:c.name,owned:c.owned,on:c.on}; c=Object.assign({fig:Figur.LIST(gg)[0]},keep); delete c.nr; c.name=keep.name; c.owned=keep.owned; c.on=keep.on; Figur.save(c); rebuild(); render(); });
      opts.querySelectorAll("[data-fig]").forEach(b=>b.onclick=()=>{ const k=b.dataset.fig; const keep={nr:c.nr,name:c.name,owned:c.owned,on:c.on}; c=Object.assign({fig:k},keep); Figur.save(c); rebuild(); render(); });
      opts.querySelectorAll("[data-skin]").forEach(b=>b.onclick=()=>set("skin",+b.dataset.skin));
      opts.querySelectorAll("[data-hair]").forEach(b=>b.onclick=()=>set("hair",b.dataset.hair));
      opts.querySelectorAll("[data-hc]").forEach(b=>b.onclick=()=>set("hc",+b.dataset.hc));
      opts.querySelectorAll("[data-shirt]").forEach(b=>b.onclick=()=>set("shirt",+b.dataset.shirt));
      opts.querySelectorAll("[data-shoes]").forEach(b=>b.onclick=()=>set("shoes",+b.dataset.shoes));
      opts.querySelectorAll("[data-cap]").forEach(b=>b.onclick=()=>set("cap",b.dataset.cap==="1"));
      opts.querySelectorAll("[data-nr]").forEach(b=>b.onclick=()=>set("nr",((c.nr==null?10:c.nr)+ +b.dataset.nr+100)%100));
      { const pk=opts.querySelector("[data-pokale]"); if(pk) pk.onclick=e=>{ e.stopPropagation(); window.Pokale&&Pokale.show(); }; }
      const ni=opts.querySelector("[data-name]"); ni.oninput=()=>{ c.name=ni.value.replace(/[^\p{L}\p{N} -]/gu,"").slice(0,10); Figur.save(c); clearTimeout(ni._t); ni._t=setTimeout(rebuild,350); };
      opts.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{ const k=b.dataset.buy, e=Figur.EXTRAS[k]; if(!Figur.spend(e.preis)) return; c.owned=Object.assign({},c.owned,{[k]:1}); c.on=Object.assign({},c.on,{[k]:1}); Figur.save(c); rebuild(); render(); });
      opts.querySelectorAll("[data-tog]").forEach(b=>b.onclick=()=>{ const k=b.dataset.tog; c.on=Object.assign({},c.on,{[k]:c.on&&c.on[k]?0:1}); Figur.save(c); rebuild(); render(); });
      opts.querySelector(".mf-ok").onclick=close; };
    const close=()=>{ on=false; removeEventListener("resize",size); d.remove(); homePic(); };
    d.querySelector(".mf-x").onclick=close;
    rebuild(); render(); addEventListener("resize",size); requestAnimationFrame(()=>{ size(); loop(); }); }
  function buildMyna(T3,g,anc){ const p=new T3.Group(); p.position.copy(anc); g.add(p); const B=new T3.MeshStandardMaterial({color:0x1f2340,roughness:.25,metalness:.25});
    const b=new T3.Mesh(new T3.SphereGeometry(.1,18,14),B); b.scale.set(.9,.95,1.25); p.add(b); const h=new T3.Group(); h.position.set(0,.1,.06); p.add(h); const hm=new T3.Mesh(new T3.SphereGeometry(.07,16,12),B); h.add(hm);
    const be=new T3.Mesh(new T3.ConeGeometry(.026,.08,10),new T3.MeshStandardMaterial({color:0xfb8500})); be.rotation.x=Math.PI/2; be.position.set(0,-.01,.08); h.add(be);
    for(const s of [-1,1]){ const y=new T3.Mesh(new T3.SphereGeometry(.025,10,8),new T3.MeshStandardMaterial({color:0xffb703})); y.scale.set(.6,1,1); y.position.set(s*.05,0,-.02); h.add(y); const e=new T3.Mesh(new T3.SphereGeometry(.013,8,6),new T3.MeshBasicMaterial({color:0xffffff})); e.position.set(s*.04,.025,.04); h.add(e); }
    const tl=new T3.Mesh(new T3.ConeGeometry(.05,.15,8),B); tl.rotation.x=-2.2; tl.position.set(0,-.03,-.15); p.add(tl); p.rotation.y=.3; }
  /* Erster Start: Junge oder Mädchen (grosse Bilder, keine Texte nötig); Standard bleibt der Luno-Junge */
  async function firstChoice(){ if(Figur.has()||document.querySelector(".mf-ov,.mf-first")) return; if(!(await three())) return;
    const d=document.createElement("div"); d.className="mf-ov mf-first"; d.innerHTML='<div class="mf-box" style="display:block;max-width:760px;padding:18px;text-align:center"><div class="mf-gender" style="grid-template-columns:1fr 1fr">'+["b","m"].map(gg=>'<button class="mf-g" data-g="'+gg+'"><img alt="" style="height:min(52vh,420px)" src="'+(Figur.snapshot({fig:Figur.LIST(gg)[0]},360,540,{ry:-.25,pose:"wave",ball:true})||"")+'"><span>'+(gg==="b"?"👦":"👧")+'</span></button>').join("")+'</div></div>';
    document.body.append(d); d.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ Figur.save({fig:Figur.LIST(b.dataset.g)[0]}); d.remove(); homePic(); if(window.speakFn) speakFn(""); });
    d.onclick=e=>{ if(e.target===d){ d.remove(); } }; }
  window.MeineFigur={open,homePic,firstChoice};
  const go=()=>{ (window.I18N&&I18N.ready?I18N.ready:Promise.resolve()).then(()=>setTimeout(homePic,300)); };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
