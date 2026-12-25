/* MynaLingua – «Skate-Strasse» (Idee Adam): mit dem eigenen Board durch eine 3D-Strasse mit Häusern, Rampen und Kurven.
   3 Spuren · wischen links/rechts · hoch = Sprung · runter = ducken · Tempo steigt langsam.
   Buchstaben über den Spuren (richtig + 2 falsch): richtig füllt das Wort oben, falsch prallt sanft ab.
   Wort fertig → ganzes Wort sagen → 15 Taler. Hindernisse lassen nur wackeln; nach 3 Wacklern «Kurz durchatmen».
   Lauf endet nach 10 Wörtern, Pokal alle 5 Wörter. Ab 4: kein Verlieren, nichts kostet Taler.
   Skate.start(opts) · Skate.active() · Skate.dbg() · Skate.board(T,cfg) (Board-Modell, auch für den Shop) */
(function(){
  const $=(s,r)=>(r||document).querySelector(s), T_=s=>window.I18N?I18N.t(s):s;
  let R=null, A=null;
  function tex(T,w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return t; }
  /* Board-Modell: Deck mit runden Enden, Muster, Sticker, 4 Räder (optional leuchtend), Raketen */
  function board(T,b,st){ b=b||{}; st=st||{}; const g=new T.Group(); const col=st.farbe||b.farbe||"#c8915a";
    const deckTex=tex(T,256,64,(x,w,h)=>{ x.fillStyle=col; x.fillRect(0,0,w,h); if(b.muster==="regenbogen"){ ["#ff4d6d","#ff9f1c","#ffd23f","#2fb84a","#2f6fd6","#9b5de5"].forEach((c,i)=>{ x.fillStyle=c; x.fillRect(0,i*h/6,w,h/6); }); }
      if(b.muster==="blitz"){ x.fillStyle="#1f2340"; x.beginPath(); x.moveTo(90,4); x.lineTo(140,30); x.lineTo(118,34); x.lineTo(170,60); x.lineTo(110,38); x.lineTo(132,34); x.closePath(); x.fill(); }
      if(b.muster==="myna"){ x.fillStyle="#1f2340"; x.beginPath(); x.arc(128,32,22,0,Math.PI*2); x.fill(); x.fillStyle="#ffb703"; x.beginPath(); x.arc(120,30,7,0,Math.PI*2); x.fill(); x.fillStyle="#fb8500"; x.beginPath(); x.moveTo(148,30); x.lineTo(166,34); x.lineTo(148,38); x.fill(); }
      if(st.sticker){ x.font="34px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(st.sticker,62,34); x.fillText(st.sticker,194,34); } });
    if(window.SkateReal) return SkateReal.board(T,b,st,deckTex); /* Adam 18.12.: realistisches Board */
    const sh=new T.Shape(); const L=.95, W=.24; sh.moveTo(-L/2+W,-W); sh.lineTo(L/2-W,-W); sh.absarc(L/2-W,0,W,-Math.PI/2,Math.PI/2,false); sh.lineTo(-L/2+W,W); sh.absarc(-L/2+W,0,W,Math.PI/2,Math.PI*1.5,false);
    const dg=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}); dg.rotateX(-Math.PI/2); const uv=dg.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setXY(i,(uv.getX(i)+L/2)/L,(uv.getY(i)+W)/(2*W)); }
    const deck=new T.Mesh(dg,new T.MeshStandardMaterial({map:deckTex,roughness:.5})); deck.position.y=.12; g.add(deck); deck.rotation.y=Math.PI/2;
    const rm=new T.MeshStandardMaterial({color:b.rad||"#f2f2f2",roughness:.4,emissive:b.leucht?(b.rad||"#5ee6c4"):"#000000",emissiveIntensity:b.leucht?1.2:0});
    for(const z of [-.3,.3]){ const tr=new T.Mesh(new T.BoxGeometry(.28,.04,.05),new T.MeshStandardMaterial({color:0xc9ced6,metalness:.9,roughness:.25})); tr.position.set(0,.08,z); g.add(tr); for(const x of [-.13,.13]){ const w=new T.Mesh(new T.CylinderGeometry(.045,.045,.05,14),rm); w.rotation.z=Math.PI/2; w.position.set(x,.05,z); w.userData.keepE=true; g.add(w); } }
    if(b.rakete){ for(const x of [-.1,.1]){ const r=new T.Mesh(new T.CylinderGeometry(.04,.05,.22,10),new T.MeshStandardMaterial({color:0xd9dde3,metalness:.8,roughness:.2})); r.rotation.x=Math.PI/2; r.position.set(x,.18,-.5); g.add(r); const f=new T.Mesh(new T.ConeGeometry(.04,.16,8),new T.MeshBasicMaterial({color:0xff9f1c})); f.rotation.x=-Math.PI/2; f.position.set(x,.18,-.66); g.add(f); g.userData.flame=(g.userData.flame||[]).concat(f); } }
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
  function start(o){ if(A) return false; const T=o.T||window.THREE; const C=Object.assign({woerterProLauf:10,pokalAlle:5,talerProWort:15,talerRichtig:2,wacklerBisPause:3,trickTaler:3},o.config||{}); const B=o.board||{tempo:2,sprung:2,trick:1}; const LANE=2.2, SEG=48;
    const d=document.createElement("div"); d.className="rc ml sk"; d.innerHTML=`<canvas></canvas><div class="hud"><div><div class="pill" data-w>📝 0/${C.woerterProLauf}</div><div class="pill" data-tal>🪙 0</div></div><div class="word" data-word></div><button class="x" data-x aria-label="${T_("Beenden")}">✕</button></div>
      <div class="msg" data-msg></div><div class="ctl"><div class="lr"><button data-l aria-label="links">◀</button><button data-r aria-label="rechts">▶</button></div><div class="lr"><button data-dn aria-label="ducken">⬇</button><button class="jump" data-j aria-label="springen">⬆</button></div></div>`;
    document.body.append(d); const cv=$("canvas",d); if(!R) R=new T.WebGLRenderer({canvas:cv,antialias:true}); else d.replaceChild(R.domElement,cv); const can=R.domElement; can.style.cssText="position:absolute;inset:0;width:100%;height:100%"; let PR=Math.min(2,devicePixelRatio||1); R.setPixelRatio(PR); R.shadowMap.enabled=true;
    const evening=o.evening!=null?!!o.evening:new Date().getHours()>=18; const REAL=!!window.SkateReal; const cam=new T.PerspectiveCamera(62,1,.1,REAL?650:320); let sc, sun, HIM=null;
    if(REAL){ sc=new T.Scene(); HIM=SkateReal.himmel(T,sc,evening,R); sun=HIM.sun; const q=SkateReal.quality(); PR=Math.min(q==="hoch"?2:q==="mittel"?1.5:1,devicePixelRatio||1); R.setPixelRatio(PR); }
    else { const sky=evening?0xffa07a:0x9fd8ff; sc=new T.Scene(); sc.background=new T.Color(sky); sc.fog=new T.Fog(sky,50,150);
    sc.add(new T.HemisphereLight(evening?0xffd0b0:0xffffff,0x6a6a7a,evening?.7:.9)); sun=new T.DirectionalLight(evening?0xffb07a:0xffffff,evening?.8:.9); sun.position.set(-20,30,10); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const sh=sun.shadow.camera; sh.left=-14; sh.right=14; sh.top=14; sh.bottom=-14; sc.add(sun,sun.target); }
    const size=()=>{ const sw=d.clientWidth||innerWidth, sh=d.clientHeight||innerHeight; R.setSize(sw,sh,false); cam.aspect=sw/sh; cam.updateProjectionMatrix(); }; /* Safe Area: Fläche ohne Statusleiste/Home-Indikator */ size(); addEventListener("resize",size);
    /* Strasse mit Häusern, Gehweg, Laternen, Bäumen */
    const asph=tex(T,256,256,(x,w,h)=>{ x.fillStyle="#5c6170"; x.fillRect(0,0,w,h); for(let i=0;i<900;i++){ x.fillStyle=`rgba(${200+Math.random()*55|0},${200+Math.random()*55|0},${200+Math.random()*55|0},.08)`; x.fillRect(Math.random()*w,Math.random()*h,2,2); } x.fillStyle="#fff"; for(const lx of [w/3,2*w/3]) for(let y=0;y<h;y+=64) x.fillRect(lx-3,y,6,36); }); asph.repeat.set(1,SEG/8);
    const roadM=new T.MeshStandardMaterial({map:asph,roughness:.85}), walkM=new T.MeshStandardMaterial({color:0xcfc8bd,roughness:.9}), winT=tex(T,64,64,(x,w,h)=>{ x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.fillStyle=evening?"#ffd36e":"#9fd8ff"; x.fillRect(10,10,44,44); x.fillStyle="#ffffff"; x.fillRect(30,10,4,44); x.fillRect(10,30,44,4); });
    const HC=[0xff9a8b,0xffd36e,0x9fd8ff,0xa8e6cf,0xd7b4f3,0xffb3c7,0xf6e7c1]; const segs=[];
    const mkSeg=z=>{ const g=new T.Group(); const r=new T.Mesh(new T.BoxGeometry(LANE*3+1,.3,SEG),roadM); r.position.y=-.15; r.receiveShadow=true; g.add(r);
      for(const s of [-1,1]){ const wk=new T.Mesh(new T.BoxGeometry(3,.4,SEG),walkM); wk.position.set(s*(LANE*1.5+2),-.05,0); wk.receiveShadow=true; g.add(wk);
        for(let i=0;i<4;i++){ const hh=5+Math.random()*7, hw=5+Math.random()*3, c=HC[Math.floor(Math.random()*HC.length)]; const wm=new T.MeshStandardMaterial({color:c,roughness:.8}); const hs=new T.Mesh(new T.BoxGeometry(hw,hh,10),wm); hs.position.set(s*(LANE*1.5+3.5+hw/2),hh/2,-SEG/2+6+i*12); hs.castShadow=true; hs.receiveShadow=true; g.add(hs);
          const roof=new T.Mesh(new T.ConeGeometry(hw*.75,2.2,4),new T.MeshStandardMaterial({color:[0xd7263d,0x2f6fd6,0x5a3a22][i%3],roughness:.7})); roof.rotation.y=Math.PI/4; roof.position.set(hs.position.x,hh+1.1,hs.position.z); g.add(roof);
          for(let fy=1.6;fy<hh-.8;fy+=2.2) for(let fz=-3;fz<=3;fz+=3){ const wn=new T.Mesh(new T.PlaneGeometry(1.1,1.1),new T.MeshBasicMaterial({map:winT})); wn.position.set(s*(LANE*1.5+3.45),fy,hs.position.z+fz); wn.rotation.y=-s*Math.PI/2; g.add(wn); } }
        for(let i=0;i<3;i++){ const lp=new T.Mesh(new T.CylinderGeometry(.08,.1,4,8),new T.MeshStandardMaterial({color:0x2b3140,metalness:.6})); lp.position.set(s*(LANE*1.5+1.2),2,-SEG/2+8+i*16); g.add(lp); const lm=new T.Mesh(new T.SphereGeometry(.28,12,8),new T.MeshStandardMaterial({color:0xfff2c0,emissive:evening?0xffd36e:0x000000,emissiveIntensity:evening?1.5:0})); lm.position.set(lp.position.x,4.1,lp.position.z); g.add(lm);
          const tr=new T.Mesh(new T.SphereGeometry(1.1,12,10),new T.MeshStandardMaterial({color:0x3fa34d,roughness:.8})); tr.position.set(s*(LANE*1.5+2.4),2.6,-SEG/2+16+i*16); tr.castShadow=true; g.add(tr); const tk=new T.Mesh(new T.CylinderGeometry(.14,.18,1.6,8),new T.MeshStandardMaterial({color:0x6b4423})); tk.position.set(tr.position.x,.8,tr.position.z); g.add(tk); } }
      g.position.z=z; sc.add(g); return {g,z}; };
    const ST=REAL?SkateReal.street(T,{LANE,SEG,abend:evening}):null; const mkSeg2=ST?(z=>{ const g=ST.segment(z); sc.add(g); return {g,z}; }):mkSeg;
    for(let i=0;i<5;i++) segs.push(mkSeg2(i*SEG));
    /* Skater: eigene Figur auf dem eigenen Board */
    const fig=window.Figur?Figur.build(T,o.fig):null; const run=new T.Group(); sc.add(run); const brd=board(T,B,o.style); run.add(brd); if(fig){ fig.g.position.y=.17; run.add(fig.g); }
    /* Dinge auf der Strasse */
    const items=[]; const coneM=new T.MeshStandardMaterial({color:0xff8a1c,roughness:.6}), barM=new T.MeshStandardMaterial({color:0xffffff,roughness:.5}), redM=new T.MeshStandardMaterial({color:0xd7263d,roughness:.5}), rampM=new T.MeshStandardMaterial({color:0x2f6fd6,roughness:.5});
    const letterMat=ch=>new T.MeshStandardMaterial({map:tex(T,128,128,(x,w,h)=>{ x.fillStyle="#fffdf5"; x.fillRect(0,0,w,h); x.strokeStyle="#2a2160"; x.lineWidth=8; x.strokeRect(4,4,w-8,h-8); x.fillStyle="#2a2160"; x.font="900 80px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(ch.length>1?ch[0]+ch.slice(1).toLowerCase():ch,w/2,h/2+6); }),emissive:0x333355,emissiveIntensity:.25});
    const add=(kind,z,lane,extra)=>{ const g=new T.Group(); g.position.set((lane-1)*-LANE,0,z); sc.add(g); const it=Object.assign({kind,z,lane,g,done:false},extra||{});
      if(kind==="cone"){ for(const dx of [-.4,.4]){ const c=new T.Mesh(new T.ConeGeometry(.28,.8,12),coneM); c.position.set(dx,.4,0); c.castShadow=true; g.add(c); const st=new T.Mesh(new T.CylinderGeometry(.2,.24,.12,12),barM); st.position.set(dx,.45,0); g.add(st); } }
      if(kind==="bar"){ for(const dx of [-1,1]){ const p=new T.Mesh(new T.CylinderGeometry(.07,.07,1.8,8),barM); p.position.set(dx,.9,0); g.add(p); } for(let i=0;i<4;i++){ const b=new T.Mesh(new T.BoxGeometry(.5,.18,.12),i%2?barM:redM); b.position.set(-.75+i*.5,1.65,0); g.add(b); } }
      if(kind==="ramp"){ const sh2=new T.Shape(); sh2.moveTo(0,0); sh2.lineTo(2.4,0); sh2.lineTo(2.4,.7); sh2.lineTo(0,0); const rg=new T.Mesh(new T.ExtrudeGeometry(sh2,{depth:1.8,bevelEnabled:false}),rampM); rg.rotation.y=-Math.PI/2; rg.position.set(.9,0,-1.2); rg.castShadow=true; g.add(rg); }
      if(kind==="coin"){ const m=new T.Mesh(new T.CylinderGeometry(.32,.32,.08,16),new T.MeshStandardMaterial({color:0xffd36e,metalness:.6,roughness:.25,emissive:0x6b4a00,emissiveIntensity:.35})); m.rotation.x=Math.PI/2; m.position.y=1; g.add(m); it.m=m; }
      if(kind==="gate"&&it.letters){ g.position.x=0; it.letters.forEach((ch,k)=>{ const m=new T.Mesh(new T.BoxGeometry(1.4,1.4,.25),letterMat(ch)); m.position.set((k-1)*-LANE,2.6,0); g.add(m); const ar=new T.Mesh(new T.TorusGeometry(.95,.09,8,20,Math.PI),new T.MeshStandardMaterial({color:[0x5ee6c4,0xff9ad5,0x9fd8ff][k]})); ar.position.set((k-1)*-LANE,1.7,0); g.add(ar); }); }
      items.push(it); return it; };
    /* Wort */ let word=null, idx=0; const wordEl=$("[data-word]",d); const cap=w=>w.charAt(0)+w.slice(1).toLowerCase(); const units=w=>window.Laut?Laut.units(w):[...w].map((c,i)=>({s:i,e:i,k:c}));
    const lsay=(w,i)=>{ const u=window.Laut?Laut.unitAt(w,i):{k:w[i]}; return window.Laut?Laut.say(u.k):u.k; }; const say=t=>{ try{ o.say&&o.say(t); }catch(e){} }, sfx=t=>{ try{ o.sfx&&o.sfx(t); }catch(e){} };
    const drawWord=()=>{ const u=window.Laut?Laut.unitAt(word.w,idx):{s:idx,e:idx}; wordEl.innerHTML="<b>"+word.e+"</b>"+[...word.w].map((c,i)=>`<span class="${i<idx?"got":i>=u.s&&i<=u.e&&idx<word.w.length?"next":""}">${i===0?c:c.toLowerCase()}</span>`).join(""); };
    const needUnit=()=>{ const u=window.Laut?Laut.unitAt(word.w,idx):{s:idx,e:idx,k:word.w[idx]}; return u; };
    const newWord=()=>{ const le=o.nextWord&&o.nextWord(); word=le?{w:String(le.w).toUpperCase(),e:le.bild||"⭐",id:le.id}:{w:"BALL",e:"⚽"}; idx=0; drawWord(); setTimeout(()=>{ if(A) say(cap(word.w)+" … "+lsay(word.w,0)+"."); },500); };
    const ALPHA="ABDEFGHIKLMNOPRSTUW";
    let nextZ=22, cnt=0; const plan=()=>{ while(nextZ<pz+140){ cnt++; const r=Math.random();
        if(cnt%3===0&&word){ add("gate",nextZ,1,{letters:null}); nextZ+=16; continue; }
        if(r<.3){ const ln=Math.floor(Math.random()*3); for(let k=0;k<5;k++) add("coin",nextZ+k*2.2,ln); nextZ+=14; }
        else if(r<.5){ add("cone",nextZ,Math.floor(Math.random()*3)); nextZ+=13; }
        else if(r<.68){ add("bar",nextZ,Math.floor(Math.random()*3)); nextZ+=13; }
        else { add("ramp",nextZ,Math.floor(Math.random()*3)); nextZ+=15; } } };
    /* Zustand */ let pz=0, lane=1, lx=0, py=0, vy=0, duckT=0, wob=0, wobN=0, breathT=0, tal=0, words=0, trickT=0, last=performance.now(), raf=0, msgT=0, end=false, speaking=false;
    const baseSp=7+B.tempo*.7, jumpV=7.5+B.sprung*.6;
    let pushT=0, pushCd=1.2, lean=0, ollieT=0, warLuft=false, fpsN=0, fpsT=0, fps=60, last0=performance.now(); const snd=REAL?SkateReal.sound():null;
    const msgEl=$("[data-msg]",d); const msg=(t,s)=>{ msgEl.innerHTML=t; msgEl.style.opacity=1; msgT=s||2; };
    const go=dl=>{ lane=Math.max(0,Math.min(2,lane+dl)); sfx("tick"); }, jump=()=>{ if(py<=.01){ vy=jumpV; ollieT=.32; sfx("tick"); } }, duck=()=>{ duckT=.9; sfx("tick"); };
    $("[data-l]",d).onpointerdown=e=>{ e.preventDefault(); go(-1); }; $("[data-r]",d).onpointerdown=e=>{ e.preventDefault(); go(1); }; $("[data-j]",d).onpointerdown=e=>{ e.preventDefault(); jump(); }; $("[data-dn]",d).onpointerdown=e=>{ e.preventDefault(); duck(); };
    let sx=null, sy=null; can.onpointerdown=e=>{ sx=e.clientX; sy=e.clientY; }; can.onpointerup=e=>{ if(sx==null) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)) go(dx<0?-1:1); else if(dy<-40) jump(); else if(dy>40) duck(); sx=null; };
    const kd=e=>{ if(e.key==="ArrowLeft"||e.key==="a") go(-1); if(e.key==="ArrowRight"||e.key==="d") go(1); if(e.key==="ArrowUp"||e.key===" "||e.key==="w") jump(); if(e.key==="ArrowDown"||e.key==="s") duck(); }; addEventListener("keydown",kd);
    const wEl=$("[data-w]",d), tEl=$("[data-tal]",d);
    newWord(); plan(); say(T_("Los geht's! Fahr durch die richtigen Buchstaben!"));
    A={dbg:{get pz(){ return pz; },set pz(v){ pz=v; },get lane(){ return lane; },set lane(v){ lane=v; lx=(v-1)*-LANE; },get word(){ return word; },get idx(){ return idx; },get tal(){ return tal; },get words(){ return words; },get wobN(){ return wobN; },items,get end(){ return end; },get fps(){ return fps; },get info(){ return {calls:R.info.render.calls,tris:R.info.render.triangles}; },get evening(){ return evening; }}};
    async function wordDone(){ speaking=true; msg("🎤 "+T_("Jetzt sag das ganze Wort!"),3); say(T_("Super! Jetzt sag das ganze Wort!")); await new Promise(r=>setTimeout(r,1300)); const ok=o.speak?await o.speak({text:cap(word.w),id:word.id,letter:false,emoji:word.e}):true; if(!A) return; speaking=false;
      words++; if(ok){ tal+=C.talerProWort; sfx("win"); msg("🎉 "+cap(word.w)+"! +"+C.talerProWort+" 🪙",2.2); if(fig) Figur.cheer(fig); } else msg("👍 "+cap(word.w),1.6); o.wordDone&&o.wordDone(word.id,!!ok);
      if(words%C.pokalAlle===0&&o.trophy) o.trophy(words>=C.woerterProLauf?"gold":"silber");
      if(words>=C.woerterProLauf){ finish(); return; } newWord(); for(const g of items) if(g.kind==="gate"&&!g.passed&&g.z>pz+20){ sc.remove(g.g); g.done=true; } }
    const loop=now=>{ if(!A) return; const rdt=Math.min(.25,(now-last)/1000), dt=Math.min(.06,rdt); last=now; if(msgT>0){ msgT-=rdt; if(msgT<=0) msgEl.style.opacity=0; }
      breathT=Math.max(0,breathT-rdt); wob=Math.max(0,wob-rdt); duckT=Math.max(0,duckT-rdt); trickT=Math.max(0,trickT-rdt);
      const speed=Math.min(baseSp+5,baseSp+pz/350)*(breathT>0?.45:1)*(wob>0?.7:1)*(speaking?.5:1); pz+=speed*dt; lx+=((lane-1)*-LANE-lx)*Math.min(1,dt*12);
      vy-=22*dt; py=Math.max(0,py+vy*dt); if(py<=0) vy=0; run.position.set(lx,py,pz); run.rotation.z=wob>0?Math.sin(now/40)*.25:0;
      brd.rotation.x=trickT>0&&B.kickflip?(1-trickT/.7)*Math.PI*2:0; brd.rotation.y=trickT>0&&!B.kickflip?(1-trickT/.7)*Math.PI*2:0; if(brd.userData.flame) for(const f of brd.userData.flame) f.scale.y=.7+Math.random()*.7;
      if(REAL){ const ziel=Math.max(-.3,Math.min(.3,((lane-1)*-LANE-lx)*.16)); lean+=(ziel-lean)*Math.min(1,dt*8); run.rotation.z+=lean;
        if(brd.userData.spin) brd.userData.spin(speed*dt); ollieT=Math.max(0,ollieT-rdt); if(trickT<=0&&brd.userData.deck){ brd.rotation.x=ollieT>.2?-.42:ollieT>0?-.42*ollieT/.2:0; }
        const amBoden=py<=.01; if(snd){ snd.roll(speed,amBoden); if(amBoden&&warLuft) snd.klack(); } warLuft=!amBoden;
        pushCd-=rdt; if(pushCd<=0&&amBoden&&duckT<=0&&!speaking){ pushT=.6; pushCd=2.2+Math.random(); } pushT=Math.max(0,pushT-rdt);
        fpsN++; fpsT+=now-last0; last0=now; if(fpsT>3000){ fps=fpsN*1000/fpsT; fpsN=0; fpsT=0; const q=SkateReal.quality(); if(fps<26&&q!=="niedrig"&&!window.__skateKeinWechsel){ SkateReal.setQuality(q==="hoch"?"mittel":"niedrig"); PR=Math.max(1,PR-.5); R.setPixelRatio(PR); size(); if(q==="mittel"){ R.shadowMap.enabled=false; sun.castShadow=false; } } } }
      if(fig&&REAL){ Figur.tick(fig,dt,{air:py>.05}); SkateReal.pose(fig,{dt,t:now/1000,air:py>.05,duck:duckT>0,push:pushT>0?pushT/.6:0,lean,basisY:.15}); }
      else if(fig){ const P=fig.pv; const crouch=duckT>0?1:py>.05?.5:.15; if(P.legL){ P.legL.rotation.x=-.35*crouch; P.legR.rotation.x=.25*crouch; P.armL.rotation.x=-.6; P.armR.rotation.x=.6; P.armL.rotation.z=.9; P.armR.rotation.z=-.9; } fig.g.position.y=.17-(duckT>0?.35:0); fig.g.rotation.y=.5; Figur.tick(fig,dt,{air:py>.05}); }
      for(const it of items){ if(it.done) continue; const dz=it.z-pz;
        if(it.kind==="gate"&&!it.letters&&dz<26&&word&&idx<word.w.length){ const u=needUnit(), need=u.k.length>1?u.k:word.w[idx]; const others=[...ALPHA].filter(c=>c!==need[0]).sort(()=>Math.random()-.5).slice(0,2); it.letters=[need,...others].sort(()=>Math.random()-.5); sc.remove(it.g); const ni=add("gate",it.z,1,{letters:it.letters}); items.splice(items.indexOf(ni),1); it.g=ni.g; }
        if(it.kind==="coin"){ it.m.rotation.z+=dt*4; if(Math.abs(dz)<.8&&it.lane===lane&&py<1.6){ it.done=true; sc.remove(it.g); tal++; sfx("tick"); } }
        else if(it.kind==="ramp"){ if(Math.abs(dz)<1.2&&it.lane===lane&&py<.3){ it.done=true; vy=jumpV*1.15; trickT=.7; if(B.trick>=2){ tal+=C.trickTaler; msg((B.kickflip?"🛹 Kickflip!":"🛹 Trick!")+" +"+C.trickTaler+" 🪙",1.4); sfx("good"); } } }
        else if(it.kind==="cone"||it.kind==="bar"){ if(Math.abs(dz)<.6&&it.lane===lane){ const ok=it.kind==="cone"?py>.7:duckT>0; if(!ok){ it.done=true; wob=.8; wobN++; sfx("tick"); msg("🙂 "+T_("Wackel! Weiter geht's!"),1.2); if(wobN%C.wacklerBisPause===0){ breathT=2.5; msg("🌬️ "+T_("Kurz durchatmen …"),2.5); say(T_("Kurz durchatmen …")); } } else { it.done=true; } } }
        else if(it.kind==="gate"&&dz<0&&!it.passed&&it.letters){ it.passed=true; const ch=it.letters[lane], u=needUnit(), need=u.k.length>1?u.k:word.w[idx];
          if(ch===need){ idx=u.e+1; tal+=C.talerRichtig; sfx("good"); drawWord(); if(idx>=word.w.length) wordDone(); else { say(lsay(word.w,idx)); msg("✅ "+T_("Richtig!")+" «"+lsay(word.w,idx)+"»",1.5); } }
          else { wob=.5; sfx("bad"); msg("🙂 "+T_("Das war")+" «"+ch+"» – "+T_("wir brauchen")+" «"+lsay(word.w,idx)+"»",1.8); say(lsay(word.w,idx)); } }
        if(dz<-12){ it.done=true; sc.remove(it.g); } }
      for(let i=items.length-1;i>=0;i--) if(items[i].done&&!items[i].g.parent) items.splice(i,1);
      for(const s of segs){ if(s.z+SEG/2<pz-20){ s.z+=SEG*segs.length; s.g.position.z=s.z; } } plan();
      wEl.textContent="📝 "+words+"/"+C.woerterProLauf; tEl.textContent="🪙 "+tal;
      cam.position.lerp(new T.Vector3(lx*.6,py+3.4,pz-6.4),Math.min(1,dt*6)); cam.lookAt(lx*.4,py+1.3,pz+8); if(HIM) HIM.update(lx,pz); else { sun.position.set(lx-20,30,pz+10); sun.target.position.set(lx,0,pz+5); }
      R.render(sc,cam); raf=requestAnimationFrame(loop); };
    const stop=()=>{ if(!A) return; cancelAnimationFrame(raf); if(snd) snd.stop(); R.toneMapping=T.NoToneMapping; removeEventListener("resize",size); removeEventListener("keydown",kd);
      sc.traverse(q=>{ if(q.geometry) q.geometry.dispose(); if(q.material){ (Array.isArray(q.material)?q.material:[q.material]).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } }); d.remove(); A=null; o.onEnd&&o.onEnd({taler:tal,words}); };
    function finish(){ if(end) return; end=true; cancelAnimationFrame(raf); const pn=document.createElement("div"); pn.className="panel"; pn.innerHTML=`<div class="box" style="max-width:480px"><h2 style="margin:4px 0">🛹 ${T_("Super gefahren!")}</h2><p class="sub">📝 ${words} ${T_("Wörter")} · 🪙 ${tal} ${T_("Mond-Taler")}</p><button class="go" data-fertig>👍 ${T_("Fertig")}</button></div>`; d.append(pn); say(T_("Super gefahren!")); $("[data-fertig]",pn).onclick=stop; }
    $("[data-x]",d).onclick=()=>{ if(end) return; finish(); };
    raf=requestAnimationFrame(t=>{ last=t; loop(t); }); return true; }
  window.Skate={start,board,active:()=>!!A,dbg:()=>A&&A.dbg};
})();
