/* MynaLingua – «Myna-Lauf 3D»: Endlos-Läufer in der eigenen Mond-Welt (eigene Figur, keine Kopie bekannter Läufer-Spiele)
   3 Spuren, springen, Buchstaben-Tore mit dem richtigen Laut des Suchworts, Mond-Taler, Jetpack zum Fliegen.
   Sanft ab 4: Hindernisse lassen nur stolpern (kurz langsamer, sofort weiter) – kein Verlieren, beenden jederzeit mit ✕.
   Laeufer.start(opts) · Laeufer.active() · Laeufer.dbg() */
(function(){
  const $=(s,r)=>(r||document).querySelector(s), T_=s=>window.I18N?I18N.t(s):s;
  let R=null, A=null;
  const css=document.createElement("style"); css.textContent=`.ml .ctl .jump{background:#5ee6c4}.ml .jet{position:absolute;left:50%;bottom:max(130px,22vh);transform:translateX(-50%);font:900 1.6rem Nunito,sans-serif;color:#7ff6ff;text-shadow:0 3px 0 #0006;pointer-events:none}`; document.head.append(css);
  function tex(T,w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return t; }
  function start(o){ if(A) return false; const T=o.T||window.THREE; const LANE=2.2, SEG=40;
    const d=document.createElement("div"); d.className="rc ml"; d.innerHTML=`<canvas></canvas><div class="hud"><div><div class="pill" data-m>🏃 0 m</div><div class="pill" data-tal>🪙 0</div></div><div class="word" data-word></div><div style="width:56px"></div></div>
      <div class="ctl"><div class="lr"><button data-l aria-label="links">◀</button><button data-r aria-label="rechts">▶</button></div><button class="jump" data-j aria-label="springen">⬆</button></div><div class="jet" data-jet hidden>🚀 JETPACK 🚀</div><div class="msg" data-msg></div><button class="x" data-x aria-label="${T_("Schliessen")}">✕</button>`;
    document.body.append(d); const cv=$("canvas",d); if(!R) R=new T.WebGLRenderer({canvas:cv,antialias:true}); else d.replaceChild(R.domElement,cv); const can=R.domElement; can.style.cssText="position:absolute;inset:0;width:100%;height:100%";
    let PR=Math.min(2,devicePixelRatio||1); R.setPixelRatio(PR); R.shadowMap.enabled=false;
    const sc=new T.Scene(); sc.background=new T.Color(0x1d2466); sc.fog=new T.Fog(0x1d2466,40,120); const cam=new T.PerspectiveCamera(64,1,.1,300);
    sc.add(new T.HemisphereLight(0xc9d8ff,0x3a2f7a,.95)); const sun=new T.DirectionalLight(0xffffff,.7); sun.position.set(10,20,-10); sc.add(sun);
    const size=()=>{ const sw=d.clientWidth||innerWidth, sh=d.clientHeight||innerHeight; R.setSize(sw,sh,false); cam.aspect=sw/sh; cam.updateProjectionMatrix(); }; /* Safe Area: Fläche ohne Statusleiste/Home-Indikator */ size(); addEventListener("resize",size);
    /* Himmel: Sterne, Mond, Planeten */
    { const g=new T.BufferGeometry(), a=[]; for(let i=0;i<900;i++){ const th=Math.random()*Math.PI*2, ph=Math.random()*1.3, r=200; a.push(Math.cos(th)*Math.cos(ph)*r,Math.sin(ph)*r-20,Math.sin(th)*Math.cos(ph)*r); } g.setAttribute("position",new T.Float32BufferAttribute(a,3)); const st=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.5,sizeAttenuation:false})); sc.add(st); A_sky=st; }
    var A_sky; const moon=new T.Mesh(new T.SphereGeometry(18,24,18),new T.MeshBasicMaterial({color:0xfff4c2})); sc.add(moon); const planet=new T.Mesh(new T.SphereGeometry(9,20,14),new T.MeshStandardMaterial({color:0xff9a76,roughness:.6})); sc.add(planet);
    const ring=new T.Mesh(new T.TorusGeometry(14,.8,6,40),new T.MeshBasicMaterial({color:0xffd36e})); ring.rotation.x=1.2; planet.add(ring);
    /* Weg aus Mond-Platten (wird immer weiter vorne neu gelegt) */
    const roadT=tex(T,256,256,(x,w,h)=>{ x.fillStyle="#7b6fd6"; x.fillRect(0,0,w,h); x.fillStyle="#8f84e6"; for(let i=0;i<6;i++) x.fillRect(i*44,0,4,h); x.fillStyle="#5ee6c4"; x.fillRect(w/3-3,0,6,h); x.fillRect(w*2/3-3,0,6,h); x.fillStyle="#ffd36e"; for(let j=0;j<4;j++){ x.beginPath(); x.arc(w/6,j*64+32,4,0,7); x.fill(); x.beginPath(); x.arc(w*5/6,j*64+32,4,0,7); x.fill(); } });
    roadT.repeat.set(1,SEG/6); const roadM=new T.MeshStandardMaterial({map:roadT,roughness:.7}), edgeM=new T.MeshStandardMaterial({color:0xffd36e,emissive:0xffb000,emissiveIntensity:.3}), islandM=new T.MeshStandardMaterial({color:0x4a3fb8,roughness:.9});
    const segs=[]; const mkSeg=z=>{ const g=new T.Group(); const r=new T.Mesh(new T.BoxGeometry(LANE*3+.6,.4,SEG),roadM); r.position.y=-.2; g.add(r); for(const s of [-1,1]){ const e=new T.Mesh(new T.BoxGeometry(.3,.3,SEG),edgeM); e.position.set(s*(LANE*1.5+.45),.05,0); g.add(e); }
      const isl=new T.Mesh(new T.ConeGeometry(LANE*1.8,6,7),islandM); isl.rotation.x=Math.PI; isl.position.y=-3.4; isl.scale.z=SEG/(LANE*3.6); g.add(isl);
      for(let k=0;k<3;k++){ const side=k%2?1:-1; const rk=new T.Mesh(new T.DodecahedronGeometry(1+Math.random()*1.5),new T.MeshStandardMaterial({color:[0xff9ad5,0x9fd8ff,0xa8e6cf,0xffd36e][Math.floor(Math.random()*4)],roughness:.6})); rk.position.set(side*(LANE*1.5+3+Math.random()*6),-1+Math.random()*3,(Math.random()-.5)*SEG); g.add(rk); }
      g.position.z=z; sc.add(g); return {g,z}; };
    for(let i=0;i<6;i++) segs.push(mkSeg(i*SEG));
    /* Läufer: eigene Figur mit Myna */
    const fig=window.Figur?Figur.build(T,o.fig):null; const run=new T.Group(); sc.add(run); if(fig){ run.add(fig.g); }
    const myna=new T.Group(); { const B=new T.MeshStandardMaterial({color:0x1f2340,roughness:.25,metalness:.25}); const b=new T.Mesh(new T.SphereGeometry(.085,14,10),B); b.scale.set(.9,.95,1.25); myna.add(b); const h=new T.Mesh(new T.SphereGeometry(.06,12,10),B); h.position.set(0,.085,.05); myna.add(h); const be=new T.Mesh(new T.ConeGeometry(.022,.07,8),new T.MeshStandardMaterial({color:0xfb8500})); be.rotation.x=Math.PI/2; be.position.set(0,.08,.12); myna.add(be); if(fig) myna.position.copy(fig.anchor); run.add(myna); }
    const jet=new T.Group(); { const m=new T.MeshStandardMaterial({color:0xdfe3ee,metalness:.6,roughness:.3}); for(const s of [-1,1]){ const c=new T.Mesh(new T.CylinderGeometry(.09,.09,.42,12),m); c.position.set(s*.11,1.25,-.2); jet.add(c); const fl=new T.Mesh(new T.ConeGeometry(.08,.35,10),new T.MeshBasicMaterial({color:0xffb000})); fl.rotation.x=Math.PI; fl.position.set(s*.11,.88,-.2); jet.add(fl); jet.userData.fl=(jet.userData.fl||[]).concat([fl]); } jet.visible=false; run.add(jet); }
    /* Dinge auf dem Weg */
    const items=[]; const coinG=new T.CylinderGeometry(.35,.35,.1,16), coinM=new T.MeshStandardMaterial({color:0xffd36e,metalness:.6,roughness:.25,emissive:0x6b4a00,emissiveIntensity:.35});
    const hurdleM=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}), boxM=new T.MeshStandardMaterial({color:0xff9ad5,roughness:.6});
    const letterMat=(ch)=>new T.MeshStandardMaterial({map:tex(T,128,128,(x,w,h)=>{ x.fillStyle="#fffdf5"; x.fillRect(0,0,w,h); x.strokeStyle="#2a2160"; x.lineWidth=8; x.strokeRect(4,4,w-8,h-8); x.fillStyle="#2a2160"; x.font="900 84px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(ch,w/2,h/2+6); }),emissive:0x333355,emissiveIntensity:.35});
    const add=(kind,z,lane,extra)=>{ const g=new T.Group(); g.position.set((lane-1)*-LANE,0,z); sc.add(g); const it=Object.assign({kind,z,lane,g,done:false},extra||{});
      if(kind==="coin"){ const m=new T.Mesh(coinG,coinM); m.rotation.x=Math.PI/2; m.position.y=it.air?3.6:1; g.add(m); it.m=m; }
      if(kind==="hurdle"){ for(const [x,y,r] of [[-.6,.45,.35],[0,.55,.42],[.6,.45,.35]]){ const s=new T.Mesh(new T.SphereGeometry(r,12,10),hurdleM); s.position.set(x,y,0); g.add(s); } }
      if(kind==="box"){ const b=new T.Mesh(new T.BoxGeometry(1.7,1.7,1.4),boxM); b.position.y=.85; g.add(b); const st=new T.Mesh(new T.OctahedronGeometry(.4),new T.MeshStandardMaterial({color:0xffd36e,emissive:0xffb000,emissiveIntensity:.6})); st.position.y=2.1; g.add(st); it.st=st; }
      if(kind==="jet"){ const c=new T.Mesh(new T.CylinderGeometry(.25,.25,.7,12),new T.MeshStandardMaterial({color:0x7ff6ff,emissive:0x39f2ff,emissiveIntensity:.7})); c.position.y=1.2; g.add(c); it.m=c; }
      if(kind==="gate"){ g.position.x=0; it.meshes=[]; it.letters.forEach((ch,k)=>{ const m=new T.Mesh(new T.BoxGeometry(1.5,1.5,.25),letterMat(ch)); m.position.set((k-1)*-LANE,1.9,0); g.add(m); const ar=new T.Mesh(new T.TorusGeometry(1.05,.1,8,20,Math.PI),new T.MeshStandardMaterial({color:[0x5ee6c4,0xff9ad5,0x9fd8ff][k]})); ar.position.set((k-1)*-LANE,1.0,0); g.add(ar); }); }
      items.push(it); return it; };
    /* Suchwort */
    let word=null, idx=0; const wordEl=$("[data-word]",d); const cap=w=>w.charAt(0)+w.slice(1).toLowerCase();
    const lsay=(w,i)=>{ const u=window.Laut?Laut.unitAt(w,i):{k:w[i]}; return window.Laut?Laut.say(u.k):u.k; };
    const say=t=>{ try{ o.say&&o.say(t); }catch(e){} }, sfx=t=>{ try{ o.sfx&&o.sfx(t); }catch(e){} };
    const drawWord=()=>{ const u=window.Laut?Laut.unitAt(word.w,idx):{s:idx,e:idx}; wordEl.innerHTML="<b>"+word.e+"</b>"+[...word.w].map((c,i)=>`<span class="${i<idx?"got":i>=u.s&&i<=u.e&&idx<word.w.length?"next":""}">${i===0?c:c.toLowerCase()}</span>`).join(""); };
    const newWord=()=>{ const le=o.nextWord&&o.nextWord(); word=le?{w:le.w.toUpperCase(),e:le.bild||"⭐",id:le.id}:{w:"MOND",e:"🌙"}; idx=0; drawWord(); setTimeout(()=>{ if(A) say(cap(word.w)+" … "+lsay(word.w,0)+"."); },500); };
    const ALPHA="ABDEFGHIKLMNOPRSTUW";
    /* Strecke vorausplanen */
    let nextZ=25, cnt=0; const plan=()=>{ while(nextZ<pz+130){ cnt++; const r=Math.random();
        if(cnt%5===0){ const need=word.w[idx]; const others=[...ALPHA].filter(c=>c!==need).sort(()=>Math.random()-.5).slice(0,2); add("gate",nextZ,1,{letters:[need,...others].sort(()=>Math.random()-.5)}); nextZ+=16; continue; }
        if(cnt%17===0){ add("jet",nextZ,Math.floor(Math.random()*3)); nextZ+=10; continue; }
        if(r<.4){ const ln=Math.floor(Math.random()*3); for(let k=0;k<5;k++) add("coin",nextZ+k*2.2,ln,{air:jetT>0}); nextZ+=14; }
        else if(r<.7){ add("hurdle",nextZ,Math.floor(Math.random()*3)); nextZ+=12; }
        else { const free=Math.floor(Math.random()*3); for(let l=0;l<3;l++) if(l!==free&&Math.random()<.7) add("box",nextZ,l); nextZ+=14; } } };
    /* Zustand */
    let pz=0, lane=1, lx=0, py=0, vy=0, speed=8, stumble=0, jetT=0, tal=0, words=0, last=performance.now(), raf=0, msgT=0, end=false;
    const msgEl=$("[data-msg]",d); const msg=(t,s)=>{ msgEl.innerHTML=t; msgEl.style.opacity=1; msgT=s||2; };
    const go=dl=>{ lane=Math.max(0,Math.min(2,lane+dl)); sfx("tick"); }, jump=()=>{ if(py<=.01&&jetT<=0){ vy=8.5; sfx("tick"); } };
    $("[data-l]",d).onpointerdown=e=>{ e.preventDefault(); go(-1); }; $("[data-r]",d).onpointerdown=e=>{ e.preventDefault(); go(1); }; $("[data-j]",d).onpointerdown=e=>{ e.preventDefault(); jump(); };
    let sx=null, sy=null; can.onpointerdown=e=>{ sx=e.clientX; sy=e.clientY; }; can.onpointerup=e=>{ if(sx==null) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)) go(dx<0?-1:1); else if(dy<-40) jump(); sx=null; };
    const kd=e=>{ if(e.key==="ArrowLeft"||e.key==="a") go(-1); if(e.key==="ArrowRight"||e.key==="d") go(1); if(e.key==="ArrowUp"||e.key===" "||e.key==="w") jump(); }; addEventListener("keydown",kd);
    const mEl=$("[data-m]",d), tEl=$("[data-tal]",d), jEl=$("[data-jet]",d);
    newWord(); plan(); say(T_("Los geht's! Lauf, spring und sammle die richtigen Buchstaben!"));
    A={dbg:{get pz(){ return pz; },set pz(v){ pz=v; },get lane(){ return lane; },set lane(v){ lane=v; lx=(v-1)*-LANE; },get word(){ return word; },get idx(){ return idx; },get tal(){ return tal; },get jetT(){ return jetT; },jet(){ jetT=6; },items}};
    const loop=now=>{ if(!A) return; const rdt=Math.min(.25,(now-last)/1000), dt=Math.min(.06,rdt); last=now;
      if(msgT>0){ msgT-=rdt; if(msgT<=0) msgEl.style.opacity=0; }
      speed=Math.min(14,8+pz/300); const v=speed*(stumble>0?.55:1)*(jetT>0?1.25:1); stumble=Math.max(0,stumble-rdt); pz+=v*dt;
      lx+=((lane-1)*-LANE-lx)*Math.min(1,dt*12);
      if(jetT>0){ jetT-=rdt; py+=(3.6-py)*Math.min(1,dt*4); vy=0; if(jetT<=0) msg("🚀 "+T_("Landung!"),1.2); } else { vy-=24*dt; py=Math.max(0,py+vy*dt); if(py<=0) vy=0; }
      jet.visible=jetT>0; jEl.hidden=!(jetT>0); if(jet.visible) for(const f of jet.userData.fl) f.scale.y=.8+Math.random()*.6;
      run.position.set(lx,py,pz);
      /* Läufer-Animation */
      if(fig){ const ph=pz*1.15; const air=py>.05; const sw=air?.3:Math.sin(ph)*.9; fig.pv.legL.rotation.x=air?-.6:sw; fig.pv.legR.rotation.x=air?.4:-sw; fig.pv.armL.rotation.x=air?-1.2:-sw*.9; fig.pv.armR.rotation.x=air?-1.2:sw*.9; if(jetT>0){ fig.pv.legL.rotation.x=.25; fig.pv.legR.rotation.x=.1; fig.pv.armL.rotation.x=fig.pv.armR.rotation.x=.3; }
        Figur.tick(fig,dt,{air,stumble:stumble>0?stumble:0}); }
      /* Kollisionen */
      for(const it of items){ if(it.done) continue; const dz=it.z-pz;
        if(it.kind==="coin"){ it.m.rotation.z+=dt*4; if(Math.abs(dz)<.8&&it.lane===lane&&Math.abs((it.air?3.6:1)-(py+1))<1.4){ it.done=true; sc.remove(it.g); tal++; sfx("tick"); } }
        else if(it.kind==="jet"){ it.m.rotation.y+=dt*3; if(Math.abs(dz)<.9&&it.lane===lane&&py<1.5){ it.done=true; sc.remove(it.g); jetT=6; sfx("win"); msg("🚀 "+T_("Jetpack! Flieg und sammle Taler!"),2); say(T_("Jetpack! Flieg los!")); for(let k=0;k<12;k++) add("coin",pz+8+k*2.4,[0,1,2][Math.floor(k/4)%3],{air:true}); } }
        else if((it.kind==="hurdle"||it.kind==="box")&&jetT<=0){ if(it.st) it.st.rotation.y+=dt*2; if(Math.abs(dz)<.7&&it.lane===lane&&!(it.kind==="hurdle"&&py>.7)){ it.done=true; stumble=1; sfx("bad"); msg("🙂 "+T_("Hoppla! Weiter geht's!"),1.3); } }
        else if(it.kind==="gate"&&dz<0&&!it.passed){ it.passed=true; const ch=it.letters[lane], need=word.w[idx];
          if(ch===need){ idx++; tal+=2; sfx("good"); drawWord(); if(idx>=word.w.length){ words++; tal+=5; msg("🎉 "+cap(word.w)+"! +5 🪙",2.2); say(T_("Super!")+" "+cap(word.w)+"!"); if(fig) Figur.cheer(fig); o.wordDone&&o.wordDone(word.id); setTimeout(()=>{ if(A){ newWord(); for(const g of items) if(g.kind==="gate"&&!g.passed&&g.z>pz+20){ const nd=word.w[idx]; if(!g.letters.includes(nd)) { g.letters[Math.floor(Math.random()*3)]=nd; sc.remove(g.g); const ng=add("gate",g.z,1,{letters:g.letters}); g.done=true; } } } },900); } else { say(lsay(word.w,idx)); msg("✅ "+T_("Richtiges Tor!"),1.2); } }
          else { sfx("bad"); msg("🙂 "+T_("Das war")+" «"+ch+"» – "+T_("wir brauchen")+" «"+lsay(word.w,idx)+"»",1.8); } }
        if(dz<-10){ it.done=true; sc.remove(it.g); } }
      for(let i=items.length-1;i>=0;i--) if(items[i].done&&!items[i].g.parent) items.splice(i,1);
      /* Weg verlängern */
      for(const s of segs){ if(s.z+SEG/2<pz-20){ s.z+=SEG*segs.length; s.g.position.z=s.z; } } plan();
      mEl.textContent="🏃 "+Math.round(pz)+" m"; tEl.textContent="🪙 "+tal;
      cam.position.lerp(new T.Vector3(lx*.6,py+3.6,pz-6.5),Math.min(1,dt*6)); cam.lookAt(lx*.4,py+1.4,pz+8);
      moon.position.set(-60,55,pz+150); planet.position.set(70,40,pz+180); if(A_sky) A_sky.position.set(0,0,pz);
      R.render(sc,cam); raf=requestAnimationFrame(loop); };
    const stop=()=>{ if(!A) return; cancelAnimationFrame(raf); removeEventListener("resize",size); removeEventListener("keydown",kd);
      sc.traverse(q=>{ if(q.geometry) q.geometry.dispose(); if(q.material){ (Array.isArray(q.material)?q.material:[q.material]).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } }); d.remove(); A=null; o.onEnd&&o.onEnd({taler:tal,meter:Math.round(pz),words}); };
    $("[data-x]",d).onclick=()=>{ if(end) return; end=true; cancelAnimationFrame(raf); const pn=document.createElement("div"); pn.className="panel"; pn.innerHTML=`<div class="box" style="max-width:480px"><h2 style="margin:4px 0">🏃 ${Math.round(pz)} m!</h2><p class="sub">🪙 ${tal} ${T_("Mond-Taler")} · 📝 ${words} ${T_("Wörter")}</p><button class="go" data-weiter style="background:#ffd36e;box-shadow:0 4px 0 #d9a93a">▶️ ${T_("Weiter laufen")}</button><button class="go" data-fertig>✅ ${T_("Fertig")}</button></div>`; d.append(pn);
      say(T_("Super gelaufen!")); $("[data-weiter]",pn).onclick=()=>{ pn.remove(); end=false; last=performance.now(); raf=requestAnimationFrame(loop); }; $("[data-fertig]",pn).onclick=stop; };
    raf=requestAnimationFrame(t=>{ last=t; loop(t); }); return true; }
  window.Laeufer={start,active:()=>!!A,dbg:()=>A&&A.dbg};
})();
