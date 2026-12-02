/* MynaLingua – Autorennen «Mond-Stadt» (echtes 3D im Stil der Block-Welt)
   Auto wählen → Countdown mit Myna → 2 Runden gegen 3 Gegner → Ziel → Podest mit Pokal → zurück in die Welt.
   Lernen: Buchstaben-Tore (richtiger Laut des Suchworts), Turbo nur bei richtig erkanntem Wort (ohne Mikrofon: Prüf-Aufgabe), Mond-Taler auf der Strecke.
   Sanft: kein Crash-Schaden, Auto prallt weich ab, Gegner in der einfachen Stufe langsamer. Zu zweit im Familienraum (nur Positionen, kein Chat).
   Rennen.start(opts) · Rennen.onNet(msg) · Rennen.active() */
(function(){
  const $=(s,r)=>(r||document).querySelector(s), T_=s=>window.I18N?I18N.t(s):s;
  let R=null, A=null; /* Renderer, aktives Rennen */
  const css=document.createElement("style"); css.textContent=`
  .rc{position:fixed;inset:0;z-index:7000;background:#0b1640;font-family:Nunito,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
  .rc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .rc .hud{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}
  .rc .pill{background:#0009;border-radius:16px;padding:6px 12px;font:900 1.05rem Nunito,sans-serif;margin:2px}
  .rc .word{display:flex;gap:4px;align-items:center;background:#0009;border-radius:16px;padding:6px 10px}.word .mdots{display:flex;align-items:center;gap:6px;font-size:1rem;color:#ffd36e;margin-left:6px}.word .mdots span.dots{background:none!important;padding:0!important;border:0!important;opacity:1!important;color:#ffd36e;letter-spacing:2px;font-size:1.1rem}.rc .word b{font-size:1.8rem}
  .rc .word span{min-width:30px;height:40px;border-radius:9px;border:3px solid #ffffff40;color:#ffffff70;font:900 1.5rem/34px Nunito,sans-serif;text-align:center}
  .rc .word span.got{background:#ffd36e;border-color:#ffd36e;color:#2a2160}.rc .word span.next{background:#5ee6c4;border-color:#5ee6c4;color:#2a2160}
  .rc .ctl{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px max(14px,env(safe-area-inset-bottom));pointer-events:none}
  .rc .ctl button{pointer-events:auto;border:0;border-radius:50%;width:clamp(78px,14vw,112px);height:clamp(78px,14vw,112px);font:900 2.4rem sans-serif;background:#ffffffd8;color:#2a2160;box-shadow:0 6px 0 #0004;touch-action:none}
  .rc .ctl .lr{display:flex;gap:14px}.rc .ctl button.on{transform:translateY(3px);background:#5ee6c4}
  .rc .ctl .mic{background:#ffd36e;font-size:2rem;display:flex;flex-direction:column;align-items:center;justify-content:center}.rc .ctl .mic small{font:900 .8rem Nunito,sans-serif}
  .rc .big{position:absolute;left:0;right:0;top:34%;text-align:center;font:900 clamp(3rem,14vw,8rem) Nunito,sans-serif;text-shadow:0 6px 0 #0005;pointer-events:none}
  .rc .msg{position:absolute;left:50%;top:20%;transform:translateX(-50%);background:#fffdf5ee;color:#2a2160;border-radius:20px;padding:10px 18px;font:900 clamp(1rem,3vw,1.4rem) Nunito,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;max-width:86vw}
  .rc .x{position:absolute;right:10px;top:max(10px,env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;border:0;background:#ff4d6d;color:#fff;font:900 1.3rem sans-serif;z-index:3}
  .rc .panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0b1640cc;z-index:4;padding:14px}
  .rc .panel .box{background:#fffdf5;color:#2a2160;border-radius:26px;padding:18px;max-width:760px;width:100%;text-align:center;max-height:92vh;overflow:auto}
  .rc .cars{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:10px 0}
  .rc .cars button{border:4px solid #e6e1ff;background:#fff;border-radius:18px;padding:10px 6px;font:900 1rem Nunito,sans-serif;color:#2a2160;cursor:pointer}.rc .cars button .e{font-size:2.6rem;display:block}.rc .cars button.on{border-color:#5ee6c4;background:#f0fffa}
  .rc .go{border:0;border-radius:18px;padding:14px 22px;font:900 1.3rem Nunito,sans-serif;background:#5ee6c4;color:#2a2160;box-shadow:0 4px 0 #2fb89a;margin:6px;cursor:pointer}
  .rc .sub{font:800 .95rem Nunito,sans-serif;color:#5b5490}
  .rc .turbo{position:absolute;left:50%;bottom:max(130px,22vh);transform:translateX(-50%);font:900 1.6rem Nunito,sans-serif;color:#ffd36e;text-shadow:0 3px 0 #0006;pointer-events:none}`;
  document.head.append(css);

  /* ---------- Strecke «Mond-Stadt»: Kurven, Hügel, Brücke ---------- */
  /* Strecken: Mond-Stadt, Wüste, Schnee, Küste, Nacht mit Lichtern */
  const TRACKS={
    stadt:{n:"Mond-Stadt",e:"🏙️",pts:[[0,0,0],[55,0,-4],[95,1,18],[108,2.2,62],[86,3.6,104],[40,4.2,118],[-8,4.2,112],[-46,2.4,92],[-72,.8,52],[-70,0,14],[-40,0,-4]],sky:0x9fd8ff,ground:0x7fd067,road:"#5d6478",scen:"stadt",bridge:true},
    wueste:{n:"Wüste",e:"🏜️",pts:[[0,0,0],[70,0,6],[112,1.5,44],[96,3,96],[44,3.5,122],[-14,2,112],[-62,1,78],[-74,0,30],[-40,0,-2]],sky:0xffe2a8,ground:0xf2d38f,road:"#8a7a66",scen:"wueste",bridge:false},
    schnee:{n:"Schnee-Berge",e:"❄️",pts:[[0,0,0],[52,1,-8],[92,3,22],[102,5,72],[66,4.6,112],[14,4.2,108],[-44,2.6,86],[-78,.6,36],[-46,0,-4]],sky:0xdcebff,ground:0xf4f8ff,road:"#7d8496",scen:"schnee",bridge:true,snow:true},
    kueste:{n:"Küste",e:"🏖️",pts:[[0,0,0],[62,0,-2],[104,1,30],[112,2,82],[72,3.6,112],[20,4,104],[-32,2,76],[-62,0,30],[-38,0,0]],sky:0xa8e4ff,ground:0xf6e2a6,road:"#6d7488",scen:"kueste",bridge:true,sea:true},
    nacht:{n:"Nacht-Stadt",e:"🌃",pts:[[0,0,0],[55,0,-4],[95,1,18],[108,2.2,62],[86,3.6,104],[40,4.2,118],[-8,4.2,112],[-46,2.4,92],[-72,.8,52],[-70,0,14],[-40,0,-4]],sky:0x14224f,ground:0x2f6b4a,road:"#3c4256",scen:"nacht",bridge:true,night:true}};
  function track(T,th){ const S=1.35; const pts=(th||TRACKS.stadt).pts.map(([x,y,z])=>new T.Vector3(x*S,y,z*S));
    const cur=new T.CatmullRomCurve3(pts,true,"centripetal"); const N=900, P=[], TA=[], NL=[]; const L=cur.getLength();
    for(let i=0;i<N;i++){ const u=i/N; const p=cur.getPointAt(u), t=cur.getTangentAt(u); P.push(p); TA.push(t); NL.push(new T.Vector3(t.z,0,-t.x).normalize()); }
    const bridge=i=>{ const u=i/N; return !!(th||TRACKS.stadt).bridge&&u>.43&&u<.53; };
    return {cur,N,P,TA,NL,L,HW:4.6,bridge}; }
  function sample(TR,s){ const L=TR.L, u=((s%L)+L)%L/L*TR.N, i=Math.floor(u), f=u-i, j=(i+1)%TR.N; return {p:TR.P[i].clone().lerp(TR.P[j],f), t:TR.TA[i].clone().lerp(TR.TA[j],f).normalize(), n:TR.NL[i].clone().lerp(TR.NL[j],f).normalize(), i}; }
  function canvasTex(T,w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; return t; }
  function buildWorld(T,sc,TR,th){ th=th||TRACKS.stadt; const {N,P,NL,HW}=TR;
    const strip=(off0,off1,y0,y1,mat,vRep)=>{ const pos=[],uv=[],idx=[]; let acc=0;
      for(let k=0;k<=N;k++){ const i=k%N, p=P[i], n=NL[i]; if(k>0) acc+=P[i].distanceTo(P[(k-1)%N]);
        pos.push(p.x+n.x*off0,p.y+y0,p.z+n.z*off0, p.x+n.x*off1,p.y+y1,p.z+n.z*off1); uv.push(0,acc/vRep,1,acc/vRep); if(k<N){ const a=k*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } }
      const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setAttribute("uv",new T.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); const m=new T.Mesh(g,mat); m.receiveShadow=true; sc.add(m); return m; };
    const road=canvasTex(T,256,256,(x,w,h)=>{ x.fillStyle=th.road; x.fillRect(0,0,w,h); for(let i=0;i<600;i++){ x.fillStyle=Math.random()<.5?"#66708a":"#555b6e"; x.fillRect(Math.random()*w,Math.random()*h,2,2); } x.fillStyle="#fff"; x.fillRect(w/2-4,0,8,h/2); x.fillStyle="#f4f4f8"; x.fillRect(0,0,10,h); x.fillRect(w-10,0,10,h); });
    strip(HW,-HW,.02,.02,new T.MeshStandardMaterial({map:road,roughness:.85}),10);
    const curb=canvasTex(T,64,64,(x,w,h)=>{ x.fillStyle="#ff4d6d"; x.fillRect(0,0,w,h/2); x.fillStyle="#fff"; x.fillRect(0,h/2,w,h/2); });
    const cm=new T.MeshStandardMaterial({map:curb,roughness:.7}); strip(HW+.9,HW,.06,.03,cm,2); strip(-HW,-HW-.9,.03,.06,cm,2);
    /* Böschung bis zum Boden, ausser auf der Brücke */
    const grassM=new T.MeshStandardMaterial({color:new T.Color(th.ground).multiplyScalar(.9).getHex(),roughness:.95,side:T.DoubleSide});
    for(const s of [1,-1]){ const pos=[],idx=[]; for(let k=0;k<=N;k++){ const i=k%N, p=P[i], n=NL[i], e=HW+.9, br=TR.bridge(i); pos.push(p.x+n.x*e*s,p.y+.06,p.z+n.z*e*s, p.x+n.x*(e+(br?0:Math.max(.5,p.y*2.2)))*s,br?p.y+.05:-.02,p.z+n.z*(e+(br?0:Math.max(.5,p.y*2.2)))*s); if(k<N){ const a=k*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } }
      const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); sc.add(new T.Mesh(g,grassM)); }
    const ground=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({color:th.ground,roughness:1})); ground.rotation.x=-Math.PI/2; ground.position.y=-.05; ground.receiveShadow=true; sc.add(ground);
    /* Fluss und Brücke */
    const mid=Math.round(N*.48), bp=P[mid], bt=TR.TA[mid]; if(th.bridge){ const river=new T.Mesh(new T.PlaneGeometry(14,400),new T.MeshStandardMaterial({color:0x58b7ff,roughness:.2,metalness:.1})); river.rotation.x=-Math.PI/2; river.rotation.z=Math.atan2(bt.x,bt.z); river.position.set(bp.x,0,bp.z); sc.add(river); }
    const railM=new T.MeshStandardMaterial({color:0xffd36e,roughness:.5}), pilM=new T.MeshStandardMaterial({color:0xd9d2c3,roughness:.8});
    if(th.bridge) for(let i=Math.floor(N*.43);i<N*.53;i+=4){ for(const s of [1,-1]){ const p=P[i], n=NL[i]; const post=new T.Mesh(new T.BoxGeometry(.25,1,.25),railM); post.position.set(p.x+n.x*(HW+.8)*s,p.y+.55,p.z+n.z*(HW+.8)*s); sc.add(post); }
      if(i%24===0){ const p=P[i]; const pil=new T.Mesh(new T.CylinderGeometry(.8,.9,p.y,10),pilM); pil.position.set(p.x,p.y/2,p.z); sc.add(pil); } }
    /* Start/Ziel */
    const p0=P[0], n0=NL[0], t0=TR.TA[0]; const chk=canvasTex(T,128,32,(x,w,h)=>{ for(let i=0;i<16;i++) for(let j=0;j<4;j++){ x.fillStyle=(i+j)%2?"#111":"#fff"; x.fillRect(i*8,j*8,8,8); } });
    const line=new T.Mesh(new T.PlaneGeometry(HW*2,1.4),new T.MeshStandardMaterial({map:chk})); line.rotation.x=-Math.PI/2; line.rotation.z=Math.atan2(t0.x,t0.z)+Math.PI/2; line.position.set(p0.x,p0.y+.04,p0.z); sc.add(line);
    const arch=new T.Group(); const am=new T.MeshStandardMaterial({color:0x7b3fe4,roughness:.5}); for(const s of [1,-1]){ const c=new T.Mesh(new T.CylinderGeometry(.3,.3,6,10),am); c.position.set(n0.x*(HW+1.4)*s,3,n0.z*(HW+1.4)*s); arch.add(c); }
    const ban=canvasTex(T,512,96,(x,w,h)=>{ x.fillStyle="#ffd36e"; x.fillRect(0,0,w,h); x.fillStyle="#2a2160"; x.font="900 58px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("🏁 "+th.n.toUpperCase()+" 🏁",w/2,h/2+4); });
    const bm=new T.Mesh(new T.BoxGeometry(HW*2+3.4,1.3,.3),[am,am,am,am,new T.MeshStandardMaterial({map:ban}),new T.MeshStandardMaterial({map:ban})]); bm.position.y=6; bm.rotation.y=Math.atan2(t0.x,t0.z); arch.add(bm); arch.position.copy(p0); sc.add(arch);
    /* Häuser und Bäume am Rand (nicht auf der Strecke) */
    const far=(x,z,d)=>{ for(let i=0;i<N;i+=6) if(Math.hypot(P[i].x-x,P[i].z-z)<d) return false; return true; };
    const houseC=[0xff9a76,0xffd36e,0x9fd8ff,0xc9a8ff,0xa8e6cf,0xffb8e0,0xf6f1e7], roofC=[0xd7263d,0x2a2160,0x3b6b3b,0x7b3fe4];
    const winT=canvasTex(T,64,64,(x,w,h)=>{ x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.fillStyle="#7fd3ff"; x.fillRect(12,12,40,40); x.fillStyle="#fff"; x.fillRect(30,12,4,40); x.fillRect(12,30,40,4); });
    const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
    const deko=(x,z,i,n)=>{ const g=new T.Group(); g.position.set(x,0,z); sc.add(g);
      if(th.scen==="wueste"){ if(i%3===0){ const r=new T.Mesh(new T.DodecahedronGeometry(1.4+(i%4)*.5),M(0xc98d62)); r.position.y=.8; r.scale.y=.7; g.add(r); } else { const cm=M(0x3f9a4f); const tr=new T.Mesh(new T.CylinderGeometry(.35,.4,3.2,10),cm); tr.position.y=1.6; g.add(tr); for(const s of [-1,1]){ const a=new T.Mesh(new T.CylinderGeometry(.22,.22,1.2,8),cm); a.position.set(s*.6,1.9+s*.3,0); g.add(a); const b=new T.Mesh(new T.CylinderGeometry(.22,.22,.7,8),cm); b.rotation.z=Math.PI/2; b.position.set(s*.35,1.4+s*.3,0); g.add(b); } } }
      else if(th.scen==="schnee"){ if(i%4===0){ const w=M(0xffffff); for(const [y,r] of [[.6,.7],[1.5,.5],[2.2,.34]]){ const b=new T.Mesh(new T.SphereGeometry(r,14,10),w); b.position.y=y; g.add(b); } const nose=new T.Mesh(new T.ConeGeometry(.08,.4,8),M(0xff8a1c)); nose.rotation.x=Math.PI/2; nose.position.set(0,2.2,.4); g.add(nose); }
        else { const tr=new T.Mesh(new T.CylinderGeometry(.2,.3,1,8),M(0x6b4a2b)); tr.position.y=.5; g.add(tr); for(let k=0;k<3;k++){ const c=new T.Mesh(new T.ConeGeometry(1.8-k*.45,1.6,10),M(0x2f7a4f)); c.position.y=1.5+k*1.05; g.add(c); const s2=new T.Mesh(new T.ConeGeometry(1.2-k*.35,.6,10),M(0xffffff)); s2.position.y=2.1+k*1.05; g.add(s2); } } }
      else if(th.scen==="kueste"){ const tm=M(0x9a6a3a); for(let k=0;k<6;k++){ const seg=new T.Mesh(new T.CylinderGeometry(.22,.26,.8,8),tm); seg.position.set(k*k*.04,.4+k*.75,0); seg.rotation.z=-k*.06; g.add(seg); } for(let k=0;k<6;k++){ const lf=new T.Mesh(new T.SphereGeometry(1,10,6),M(0x2fb86f)); lf.scale.set(1.6,.18,.5); const a=k/6*Math.PI*2; lf.position.set(1+Math.cos(a)*1.2,4.6,Math.sin(a)*1.2); lf.rotation.y=-a; lf.rotation.z=-.3; g.add(lf); } }
      g.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); };
    if(th.sea){ const sea=new T.Mesh(new T.PlaneGeometry(1200,500),M(0x3fb0ff,{roughness:.15,metalness:.1})); sea.rotation.x=-Math.PI/2; sea.position.set(0,.02,-290); sc.add(sea); const lh=new T.Group(); for(let k=0;k<5;k++){ const b=new T.Mesh(new T.CylinderGeometry(1.4-k*.15,1.5-k*.15,2.4,16),M(k%2?0xff4d6d:0xffffff)); b.position.y=1.2+k*2.4; lh.add(b); } const lamp=new T.Mesh(new T.SphereGeometry(1,12,10),M(0xffe066,{emissive:0xffcc33,emissiveIntensity:1})); lamp.position.y=13; lh.add(lamp); lh.position.set(70,0,-24); sc.add(lh); }
    if(th.night){ const sg=new T.BufferGeometry(), sp=[]; for(let i=0;i<700;i++){ const a=Math.random()*Math.PI*2, e=Math.random()*1.2+.15, r=380; sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r); } sg.setAttribute("position",new T.Float32BufferAttribute(sp,3)); sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false})));
      const pole=M(0x9aa3b8), bulb=M(0xfff4c2,{emissive:0xffd36e,emissiveIntensity:1.6}); for(let i=0;i<N;i+=22){ for(const s of [1,-1]){ const p=P[i], n=NL[i]; const x=p.x+n.x*(HW+1.8)*s, z=p.z+n.z*(HW+1.8)*s; const pl=new T.Mesh(new T.CylinderGeometry(.1,.12,4.2,8),pole); pl.position.set(x,p.y+2.1,z); sc.add(pl); const b=new T.Mesh(new T.SphereGeometry(.38,12,10),bulb); b.position.set(x,p.y+4.4,z); sc.add(b); } }
      const edge=M(0x7ff6ff,{emissive:0x39f2ff,emissiveIntensity:1.2}); /* leuchtende Randlinien */ }
    if(th.snow){ const g2=new T.BufferGeometry(), a=[]; for(let i=0;i<1500;i++) a.push((Math.random()-.5)*300,Math.random()*60,(Math.random()-.5)*300); g2.setAttribute("position",new T.Float32BufferAttribute(a,3)); const pts=new T.Points(g2,new T.PointsMaterial({color:0xffffff,size:.35})); pts.userData.snow=true; sc.add(pts); TR.snow=pts; }
    let nh=0, nt=0; if(th.scen!=="stadt"&&th.scen!=="nacht"){ for(let i=0;i<N;i+=8){ const p=P[i], n=NL[i]; for(const s of [1,-1]){ const d2=HW+7+((i*13)%14), x=p.x+n.x*d2*s, z=p.z+n.z*d2*s; if(!far(x,z,HW+5)) continue; if(th.sea&&z<-14) continue; if(nt++<110) deko(x,z,i+(s>0?1:0)); } } }
    else for(let i=0;i<N;i+=9){ const p=P[i], n=NL[i]; for(const s of [1,-1]){ const d=HW+9+((i*13)%11), x=p.x+n.x*d*s, z=p.z+n.z*d*s; if(!far(x,z,HW+6)) continue;
        if((i/9+(s>0?1:0))%3===0&&nh<46){ nh++; const hh=4+((i*7)%5), w=5+((i*3)%3); const hg=new T.Group(); const mat=new T.MeshStandardMaterial({color:houseC[(i/9|0)%houseC.length],roughness:.8});
          const b=new T.Mesh(new T.BoxGeometry(w,hh,w),mat); b.position.y=hh/2; b.castShadow=true; hg.add(b); const r=new T.Mesh(new T.ConeGeometry(w*.78,2.2,4),new T.MeshStandardMaterial({color:roofC[(i/9|0)%roofC.length],roughness:.7})); r.position.y=hh+1.1; r.rotation.y=Math.PI/4; hg.add(r);
          const wm=new T.MeshStandardMaterial({map:winT,emissive:th.night?0xffd36e:0x334455,emissiveIntensity:th.night?1.1:.2}); for(let k=0;k<2;k++){ const wi=new T.Mesh(new T.PlaneGeometry(1.2,1.2),wm); wi.position.set(-w/4+k*w/2,hh*.6,w/2+.01); hg.add(wi); }
          hg.position.set(x,0,z); hg.rotation.y=Math.atan2(-n.x*s,-n.z*s); sc.add(hg); }
        else if(nt<90){ nt++; const tg=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(.25,.35,2,8),new T.MeshStandardMaterial({color:0x8a5a35})); tr.position.y=1; tg.add(tr); const cr=new T.Mesh(new T.SphereGeometry(1.6,12,10),new T.MeshStandardMaterial({color:[0x4fbf5a,0x2fa86a,0x7ad35b][i%3],roughness:.9})); cr.position.y=3; cr.castShadow=true; tg.add(cr); tg.position.set(x,0,z); sc.add(tg); } } }
    /* Mond und Wolken */
    if(th.night||th.scen==='stadt'){ const moon=new T.Mesh(new T.SphereGeometry(12,20,16),new T.MeshBasicMaterial({color:0xfff4c2})); moon.position.set(-200,120,-260); sc.add(moon); }
  }
  /* ---------- Buchstaben-Tore und Taler ---------- */
  function letterTex(T,ch,col){ return canvasTex(T,128,128,(x,w,h)=>{ x.fillStyle=col||"#fffdf5"; x.fillRect(0,0,w,h); x.strokeStyle="#2a2160"; x.lineWidth=8; x.strokeRect(4,4,w-8,h-8); x.fillStyle="#2a2160"; x.font="900 84px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(ch,w/2,h/2+6); }); }

  function start(o){ if(A) return; const T=o.T||window.THREE; const cfg=Object.assign({taler:[30,20,10,5],runden:2,gegnerTempo:.8,tempo:10},o.config||{}); const VOL=window.MYNA_VOL||{fx:()=>.8};
    const d=document.createElement("div"); d.className="rc"; d.innerHTML=`<canvas></canvas><div class="hud"><div><div class="pill" data-lap></div><div class="pill" data-pos></div><div class="pill" data-tal>🪙 0</div></div><div class="word" data-word></div><div style="width:56px"></div></div>
      <div class="ctl"><div class="lr"><button data-l aria-label="links">◀</button><button data-r aria-label="rechts">▶</button></div><button class="mic" data-mic>🎤<small>${T_("Turbo")}</small></button></div><div class="turbo" data-turbo hidden>⚡ TURBO ⚡</div><div class="big" data-big></div><div class="msg" data-msg></div><button class="x" data-x aria-label="${T_("Schliessen")}">✕</button>`;
    document.body.append(d); const cv=$("canvas",d);
    if(!R){ R=new T.WebGLRenderer({canvas:cv,antialias:true}); } else { d.replaceChild(R.domElement,cv); }
    const can=R.domElement; can.style.cssText="position:absolute;inset:0;width:100%;height:100%"; let PR=Math.min(2,devicePixelRatio||1); R.setPixelRatio(PR); R.shadowMap.enabled=true;
    const TH=TRACKS[o.track]||TRACKS.stadt; const sc=new T.Scene(); sc.background=new T.Color(TH.sky); sc.fog=new T.Fog(TH.sky,TH.night?70:90,TH.night?220:260);
    const cam=new T.PerspectiveCamera(62,1,.1,600); sc.add(new T.HemisphereLight(TH.night?0x8fa8ff:0xffffff,0x6f8f5a,TH.night?.45:.75)); const sun=new T.DirectionalLight(TH.night?0xc9d8ff:0xffffff,TH.night?.45:.9); sun.position.set(40,80,30); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const shc=sun.shadow.camera; shc.left=shc.bottom=-40; shc.right=shc.top=40; sc.add(sun); sc.add(sun.target);
    const TR=track(T,TH); buildWorld(T,sc,TR,TH);
    const size=()=>{ const w=innerWidth,h=innerHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }; size(); addEventListener("resize",size);
    const msgEl=$("[data-msg]",d); let msgT=0; const msg=(t,sec)=>{ msgEl.innerHTML=t; msgEl.style.opacity=1; msgT=sec||2.2; };
    const big=$("[data-big]",d);
    /* Autos */
    const mkCarObj=(type,isMe)=>{ const m=o.makeCar(type); const info=o.carInfo(type)||{len:3,seat:[0,1.2,0]}; const g=new T.Group(); g.add(m.g); m.g.position.set(0,0,0); m.g.rotation.y=0; sc.add(g); g.traverse(q=>{ if(q.isMesh) q.castShadow=true; });
      let driver=null; if(isMe&&window.Figur&&o.fig){ const f=Figur.build(T,o.fig); for(let k=0;k<12;k++) Figur.tick(f,.1,{sit:true}); f.g.scale.setScalar(.8); f.g.position.set(info.seat[0],info.seat[1]-.42,info.seat[2]); g.add(f.g); driver=f; }
      else { const hm=new T.Mesh(new T.SphereGeometry(.32,14,10),new T.MeshStandardMaterial({color:[0xff4d6d,0x1f7ae0,0xffd23f,0x7b3fe4][Math.floor(Math.random()*4)],roughness:.3})); hm.position.set(info.seat[0],info.seat[1]+.5,info.seat[2]); g.add(hm); }
      return {g,v:m.v,info,type,driver,s:0,x:0,vel:0,steer:0,lap:0,done:false}; };
    const me=mkCarObj(o.car,true); me.name=o.playerName||T_("Du"); me.me=true;
    const types=(o.aiTypes||["buggy","kombi","pickup","suv"]).filter(t=>t!==o.car).slice(0,3); while(types.length<3) types.push("buggy");
    const ai=types.map((t,i)=>{ const c=mkCarObj(t,false); c.name=["Kiko","Mimi","Bo"][i]; c.x=[-2.6,2.6,0][i]; c.s=-(i+1)*7; c.tx=c.x; c.base=cfg.tempo*cfg.gegnerTempo*(1-i*.04); return c; });
    me.s=0; me.x=0;
    /* Mitspieler aus dem Familienraum (bis 5): je ein echtes Auto, ersetzt einen Computer-Gegner */
    const remotes=new Map(), LANE=[2.6,-2.6,0,2.6,-2.6];
    const addRemote=(id,car,name)=>{ if(remotes.has(id)) return remotes.get(id); if(ai.length){ const a=ai.shift(); sc.remove(a.g); } const rc=mkCarObj(car||"buggy",false); rc.name=name||T_("Spieler")+" "+id; rc.remote=true; rc.s=-5*(remotes.size+1); rc.x=LANE[remotes.size%5]; remotes.set(id,rc); return rc; };
    if(o.net&&o.remoteCar) addRemote(o.remoteId||1,o.remoteCar,o.otherName);
    let remote=null; /* (alt) erstes Mitspieler-Auto */
    const all=()=>[me,...ai,...remotes.values()];
    const L=TR.L, LAPS=cfg.runden, END=L*LAPS;
    /* Buchstaben-Tore */
    const GATES=[.12,.29,.45,.62,.78,.92].map(f=>({s:f*L,letters:null,meshes:[],passed:-1}));
    let word=null, idx=0; const wordEl=$("[data-word]",d);
    const units=w=>window.Laut?Laut.units(w):[...w].map((c,i)=>({s:i,e:i,k:c}));
    /* ---------- Rechen-Rennen (7.1): Rechnung über der Strecke, Zahlen-Tore ---------- */
    const MATH=o.mode==="rechnen"; let mlvl=Math.max(1,Math.min(4,o.mathLevel||1)), task=null, taskT=0, mOk=0, mN=0; const rng=(()=>{ let a=(o.seed||Math.floor(Math.random()*1e9))>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })();
    const NW=o.lang==="en"?["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"]:["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn","elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn","zwanzig"];
    const newTask=()=>{ const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)); let a,b,op="+";
      if(mlvl===1){ a=ri(0,4); b=ri(1,5-a); } else if(mlvl===2){ a=ri(1,9); b=ri(1,10-a); } else if(mlvl===3){ a=ri(3,15); b=ri(2,20-a); } else { op="−"; a=ri(3,10); b=ri(1,a); }
      const r=op==="+"?a+b:a-b; task={a,b,op,r}; taskT=0; idx=0; drawTask(); setTimeout(()=>{ if(A) say(NW[a]+" "+(op==="+"?(o.lang==="en"?"plus":"plus"):(o.lang==="en"?"minus":"minus"))+" "+NW[b]+"?"); },500); };
    const dots=n=>'<span class="dots">'+"●".repeat(Math.min(n,20))+'</span>';
    const drawTask=()=>{ if(!task) return; wordEl.innerHTML=`<b>🔢</b><span class="next" style="opacity:1">${task.a} ${task.op} ${task.b} = ?</span><small class="mdots">${dots(task.a)} ${task.op} ${dots(task.b)}</small>`; };
    const numTex=n=>letterTex(T,String(n));
    const newWord=()=>{ if(MATH) return newTask(); const le=o.nextWord&&o.nextWord(); word=le?{w:le.w.toUpperCase(),e:le.bild||"⭐",id:le.id}:{w:"AUTO",e:"🚗"}; idx=0; drawWord(); setTimeout(()=>{ if(A) say(cap(word.w)+" … "+lsay(word.w,0)+"."); },600); };
    const cap=w=>w.charAt(0)+w.slice(1).toLowerCase(); const lsay=(w,i)=>{ const u=window.Laut?Laut.unitAt(w,i):{k:w[i]}; return window.Laut?Laut.say(u.k):u.k; };
    const drawWord=()=>{ const u=window.Laut?Laut.unitAt(word.w,idx):{s:idx,e:idx}; wordEl.innerHTML="<b>"+word.e+"</b>"+[...word.w].map((c,i)=>`<span class="${i<idx?"got":i>=u.s&&i<=u.e&&idx<word.w.length?"next":""}">${i===0?c:c.toLowerCase()}</span>`).join(""); };
    const say=t=>{ try{ o.say&&o.say(t); }catch(e){} }, sfx=t=>{ try{ o.sfx&&o.sfx(t); }catch(e){} };
    const ALPHA="ABDEFGHIKLMNOPRSTUW";
    const setGate=(G)=>{ for(const m of G.meshes) sc.remove(m); G.meshes=[]; if(MATH){ const r=task.r, w=new Set([r]); const opts=[r]; for(const d2 of [1,-1,2,-2,3]){ const v=r+d2; if(v>=0&&!w.has(v)&&opts.length<3){ w.add(v); opts.push(v); } } const L3=opts.sort(()=>rng()-.5); G.letters=L3.map(String);
        const sp=sample(TR,G.s); const yaw=Math.atan2(sp.t.x,sp.t.z); L3.forEach((n,k)=>{ const off=(k-1)*3; const m=new T.Mesh(new T.BoxGeometry(1.6,1.6,.3),new T.MeshStandardMaterial({map:numTex(n),emissive:0x333355,emissiveIntensity:.3})); m.position.copy(sp.p).addScaledVector(sp.n,off); m.position.y+=1.6; m.rotation.y=yaw; sc.add(m); G.meshes.push(m);
          const ring=new T.Mesh(new T.TorusGeometry(1.25,.12,8,24),new T.MeshStandardMaterial({color:[0xffd36e,0x5ee6c4,0x9fd8ff][k],roughness:.4})); ring.position.copy(m.position); ring.rotation.y=yaw; sc.add(ring); G.meshes.push(ring); }); return; }
      const need=word.w[idx]; const others=[...ALPHA].filter(c=>c!==need).sort(()=>Math.random()-.5).slice(0,2); const L3=[need,...others].sort(()=>Math.random()-.5); G.letters=L3;
      const sp=sample(TR,G.s); const yaw=Math.atan2(sp.t.x,sp.t.z); L3.forEach((ch,k)=>{ const off=(k-1)*3; const m=new T.Mesh(new T.BoxGeometry(1.6,1.6,.3),new T.MeshStandardMaterial({map:letterTex(T,ch),emissive:0x333355,emissiveIntensity:.3})); m.position.copy(sp.p).addScaledVector(sp.n,off); m.position.y+=1.6; m.rotation.y=yaw; sc.add(m); G.meshes.push(m);
        const ring=new T.Mesh(new T.TorusGeometry(1.25,.12,8,24),new T.MeshStandardMaterial({color:[0x5ee6c4,0xff9ad5,0x9fd8ff][k],roughness:.4})); ring.position.copy(m.position); ring.rotation.y=yaw; sc.add(ring); G.meshes.push(ring); }); };
    /* Taler auf der Strecke */
    const coinGeo=new T.CylinderGeometry(.5,.5,.12,18), coinMat=new T.MeshStandardMaterial({color:0xffd36e,metalness:.6,roughness:.25,emissive:0x6b4a00,emissiveIntensity:.3});
    const coins=[]; for(let k=0;k<34;k++){ const s=(.05+k/34*.93)*L, x=[-2.6,0,2.6][(k*7)%3]; if(GATES.some(G=>Math.abs(G.s-s)<10)) continue; const sp=sample(TR,s); const m=new T.Mesh(coinGeo,coinMat); m.rotation.x=Math.PI/2; m.position.copy(sp.p).addScaledVector(sp.n,x); m.position.y+=1; sc.add(m); coins.push({s,x,m,got:-1}); }
    let tal=0; const talEl=$("[data-tal]",d);
    /* Steuerung */
    const keys={}; const kd=e=>{ keys[e.key]=e.type==="keydown"; }; addEventListener("keydown",kd); addEventListener("keyup",kd);
    let btnL=false, btnR=false; const bl=$("[data-l]",d), br=$("[data-r]",d);
    const hold=(b,set)=>{ b.onpointerdown=e=>{ e.preventDefault(); set(true); b.classList.add("on"); try{ b.setPointerCapture(e.pointerId); }catch(x){} }; b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{ set(false); b.classList.remove("on"); }; };
    hold(bl,v=>btnL=v); hold(br,v=>btnR=v);
    let tilt=0; const tiltOn=(()=>{ try{ return localStorage.getItem("luno.race.tilt")==="1"; }catch(e){ return false; } })(); const ori=e=>{ const landscape=Math.abs(window.orientation||0)===90||innerWidth>innerHeight; const v=landscape?(e.beta||0)*(window.orientation===-90?-1:1):(e.gamma||0); tilt=Math.max(-1,Math.min(1,v/22)); }; if(tiltOn) addEventListener("deviceorientation",ori);
    /* Turbo nur bei richtig gesprochenem Wort */
    let turbo=0, speaking=false; const turboEl=$("[data-turbo]",d);
    $("[data-mic]",d).onclick=async()=>{ if(speaking||phase!=="race") return; if(MATH){ speaking=true; const ok=o.speakNumber?await o.speakNumber(task.r):false; speaking=false; if(!A) return; mN++; if(ok){ mOk++; const fast=taskT<4; turbo=fast?4.5:3; tal+=fast?3:2; sfx("good"); msg("⚡ "+task.a+" "+task.op+" "+task.b+" = "+task.r+"!"); say(T_("Richtig!")+" "+NW[task.r]+"!"); newTask(); GATES.forEach(g2=>{ if(Math.floor(me.s/L)*L+g2.s>me.s+25) setGate(g2); }); } else if(ok===false){ msg("🙂 "+task.a+" "+task.op+" "+task.b+" = "+task.r,2); } return; } speaking=true; const w=word; const ok=o.speak?await o.speak({text:cap(w.w),emoji:w.e,id:w.id}):false; speaking=false; if(!A) return;
      if(ok){ turbo=4.5; sfx("good"); msg("⚡ "+T_("Turbo! Super gesagt!")); say(T_("Turbo! Super gesagt!")); } else if(ok===false){ msg("👍 "+T_("Gut probiert!")); } };
    /* Ton: Motor und fröhliche Musik */
    let ac=null, eng=null, engG=null, mus=null; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); const osc=ac.createOscillator(), f=ac.createBiquadFilter(); engG=ac.createGain(); osc.type="sawtooth"; osc.frequency.value=55; f.type="lowpass"; f.frequency.value=380; engG.gain.value=0; osc.connect(f).connect(engG).connect(ac.destination); osc.start(); eng=osc;
      const notes=[523,659,784,659,587,698,880,698,523,659,784,1046,880,784,659,587]; let ni=0; mus=setInterval(()=>{ if(!ac||phase==="end") return; const v=VOL.fx()*.035; if(v<=.001) return; const t=ac.currentTime, ob=ac.createOscillator(), g=ac.createGain(); ob.type="triangle"; ob.frequency.value=notes[ni++%notes.length]/2; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.24); ob.connect(g).connect(ac.destination); ob.start(t); ob.stop(t+.26); },260); }catch(e){}
    /* Ablauf */
    let phase="count", cT=3.6, last=performance.now(), raf=0, finishOrder=[], hint=0, fpsAcc=0, fpsN=0, lastPos=4, curveCount=0;
    const lapEl=$("[data-lap]",d), posEl=$("[data-pos]",d);
    A={net:msg=>{ if(msg.t==="rcPos"&&o.net){ const r=addRemote(msg._p||1,msg.car,msg.nm); remote=remote||r; r.ns=msg.s; r.nx=msg.x; r.vel=msg.v; } if(msg.t==="rcGo"&&waiting){ waiting=false; } }};
    let waiting=!!(o.net&&o.net.connected&&o.mp==="inviter"); let waitT=10;
    A.dbg={me,ai,TR,END,GATES,L,get word(){ return word; },get task(){ return task; },get mlvl(){ return mlvl; },get mOk(){ return mOk; },get mN(){ return mN; },get idx(){ return idx; },get phase(){ return phase; },get tal(){ return tal; },get remote(){ return remote; },get remotes(){ return [...remotes.values()]; },get waiting(){ return waiting; },get cT(){ return cT; }};
    newWord(); GATES.forEach(setGate);
    say(T_("Achtung, fertig …"));
    const place=c=>{ const sorted=all().slice().sort((a,b)=>(b.done?1e9-b.doneAt:b.s)-(a.done?1e9-a.doneAt:a.s)); return sorted.indexOf(c)+1; };
    const putCar=(c,dt)=>{ const sp=sample(TR,c.s); c.g.position.copy(sp.p).addScaledVector(sp.n,c.x); c.g.position.y+=.02; const yaw=Math.atan2(sp.t.x,sp.t.z); c.g.rotation.set(0,yaw,0); c.g.rotateX(-Math.asin(Math.max(-1,Math.min(1,sp.t.y))));
      if(c.v){ for(const w of c.v.wheels) w.q.rotation.x+=c.vel*dt/w.r; for(const f of c.v.front) f.rotation.y=-c.steer*.4; } return sp; };
    const loop=now=>{ if(!A) return; const rdt=Math.min(.25,(now-last)/1000), dt=Math.min(.08,rdt); last=now; /* Uhr = echte Zeit */ fpsAcc+=dt; fpsN++; if(fpsN>=60){ const avg=fpsAcc/fpsN; fpsAcc=0; fpsN=0; if(avg>.024&&PR>1){ PR=1; R.setPixelRatio(1); size(); } else if(avg>.03&&R.shadowMap.enabled){ R.shadowMap.enabled=false; sc.traverse(q=>{ if(q.material) q.material.needsUpdate=true; }); sc.fog.far=180; } }
      if(msgT>0){ msgT-=dt; if(msgT<=0) msgEl.style.opacity=0; }
      if(phase==="count"){ if(waiting){ waitT-=rdt; big.textContent="⏳"; if(!$(".rc-wait",d)) msg("⏳ "+T_("Warte auf")+" "+(o.otherName||T_("Spieler 2"))+" …",10); if(waitT<=0) waiting=false; }
        else { const prev=Math.ceil(cT); cT-=rdt; const n=Math.ceil(cT); if(n!==prev&&n>=1&&n<=3){ say(String(n)); sfx("tick"); } big.textContent=cT>3?"":n>=1?String(n):T_("Los!"); if(cT<=0){ phase="race"; say(T_("Los!")); sfx("win"); setTimeout(()=>{ if(A&&phase==="race") big.textContent=""; },700); } } }
      /* Spieler */
      const steer=(btnL||keys.ArrowLeft||keys.a?-1:0)+(btnR||keys.ArrowRight||keys.d?1:0)+(tiltOn?tilt:0);
      if(phase==="race"&&!me.done){ taskT+=dt; turbo=Math.max(0,turbo-dt); turboEl.hidden=!(turbo>0); const off=Math.abs(me.x)>TR.HW-.4; const target=cfg.tempo*(turbo>0?1.45:1)*(off?.6:1); me.vel+=(target-me.vel)*Math.min(1,dt*(me.vel<target?1.2:2.5));
        me.steer+=(Math.max(-1,Math.min(1,steer))-me.steer)*Math.min(1,dt*8); me.x-=me.steer*6.5*dt; const lim=TR.HW+1.1; if(Math.abs(me.x)>lim){ me.x=Math.sign(me.x)*lim; me.vel*=.9; if(!me.bump){ me.bump=.6; sfx("tick"); msg("🙂 "+T_("Hoppla – sanft zurück auf die Strasse!"),1.5); } } me.bump=Math.max(0,(me.bump||0)-dt);
        me.s+=me.vel*dt; }
      else if(phase!=="race") me.vel*=.96;
      /* Gegner (einfache Stufe: langsamer) */
      for(const c of ai){ if(phase==="race"&&!c.done){ const rb=me.s-c.s>40?1.08:c.s-me.s>40?.9:1; const target=c.base*rb; c.vel+=(target-c.vel)*Math.min(1,dt); c.s+=c.vel*dt; if(Math.random()<dt*.25) c.tx=[-2.6,0,2.6][Math.floor(Math.random()*3)]; c.x+=(c.tx-c.x)*Math.min(1,dt*1.2); c.steer=(c.tx-c.x)*-.3; } }
      for(const r of remotes.values()){ if(r.ns!=null){ r.s+=(r.ns-r.s)*Math.min(1,dt*6); r.x+=(r.nx-r.x)*Math.min(1,dt*6); } }
      /* weiches Abprallen zwischen Autos (kein Schaden) */
      const cs=all(); for(let i=0;i<cs.length;i++) for(let j=i+1;j<cs.length;j++){ const a=cs[i], b=cs[j]; const ds=a.s-b.s, dx=a.x-b.x; if(Math.abs(ds)<3.6&&Math.abs(dx)<1.9){ const push=(1.9-Math.abs(dx))*.5*(dx>=0?1:-1); if(!a.remote) a.x+=push; if(!b.remote) b.x-=push; if(a===me||b===me){ if(!me.soft){ me.soft=.8; sfx("tick"); } } } } me.soft=Math.max(0,(me.soft||0)-dt);
      /* Tore und Taler */
      if(phase==="race"&&!me.done){ for(const G of GATES){ const lapS=Math.floor(me.s/L)*L+G.s; if(me.s>=lapS&&me.s-me.vel*dt<lapS&&G.passed!==Math.floor(me.s/L)){ G.passed=Math.floor(me.s/L); const lane=Math.max(0,Math.min(2,Math.round(me.x/3+1))); const ch=G.letters[lane];
            if(MATH){ mN++; const fast=taskT<4; if(+ch===task.r){ mOk++; turbo=fast?4.5:3; sfx("good"); tal+=fast?3:2; msg((fast?"⚡⚡ ":"⚡ ")+task.a+" "+task.op+" "+task.b+" = "+task.r+"!",1.6); say((fast?T_("Blitzschnell!"):T_("Richtig!"))+" "+NW[task.r]+"!"); }
              else { me.vel*=.85; sfx("bad"); msg("🙂 "+task.a+" "+task.op+" "+task.b+" = "+task.r,2.2); say(NW[task.a]+" "+(task.op==="+"?"plus":"minus")+" "+NW[task.b]+" "+(o.lang==="en"?"is":"ist")+" "+NW[task.r]+"."); }
              newTask(); GATES.forEach(g2=>{ if(Math.floor(me.s/L)*L+g2.s>me.s+25||g2===G) setTimeout(()=>{ if(A) setGate(g2); },g2===G?900:0); }); continue; }
            const need=word.w[idx];
            if(ch===need){ idx++; sfx("good"); drawWord(); tal+=2; if(idx>=word.w.length){ msg("🎉 "+cap(word.w)+"! +5 🪙"); tal+=5; say(T_("Super!")+" "+cap(word.w)+"!"); o.wordDone&&o.wordDone(word.id,true); setTimeout(()=>{ if(A){ newWord(); GATES.forEach(g2=>{ if(Math.floor(me.s/L)*L+g2.s>me.s+30) setGate(g2); }); } },1200); } else { say(lsay(word.w,idx)); msg("✅ "+T_("Richtiges Tor!")+" "+T_("Jetzt")+": «"+lsay(word.w,idx)+"»",1.6); } }
            else { sfx("bad"); msg("🙂 "+T_("Das war")+" «"+ch+"» – "+T_("wir brauchen")+" «"+lsay(word.w,idx)+"»",1.8); me.vel*=.85; }
            setTimeout(()=>{ if(A&&word) setGate(G); },900); } }
        for(const c of coins){ const lap=Math.floor(me.s/L); if(c.got===lap) continue; const cs2=lap*L+c.s; if(Math.abs(me.s-cs2)<1.6&&Math.abs(me.x-c.x)<1.4){ c.got=lap; c.m.visible=false; tal++; sfx("tick"); } if(me.s>cs2+30&&c.got!==lap&&!c.m.visible){ c.m.visible=true; } }
        for(const c of coins){ if(!c.m.visible&&c.got<Math.floor(me.s/L)) c.m.visible=true; c.m.rotation.z+=dt*3; } talEl.textContent="🪙 "+tal; }
      /* Runden, Ziel */
      for(const c of all()){ if(!c.done&&c.s>=END){ c.done=true; c.doneAt=performance.now(); finishOrder.push(c); if(c===me){ finish(); } } }
      const lap=Math.min(LAPS,Math.floor(Math.max(0,me.s)/L)+1); if(lap!==me.lapShown&&phase==="race"){ if(me.lapShown) { msg("🏁 "+T_("Noch eine Runde!")); say(T_("Noch eine Runde!")); } me.lapShown=lap; } lapEl.textContent="🏁 "+T_("Runde")+" "+lap+"/"+LAPS;
      const pl=place(me); posEl.textContent="🏆 "+T_("Platz")+" "+pl+"/"+all().length; if(phase==="race"&&pl<lastPos&&me.s>20){ msg("🚀 "+T_("Überholt!"),1.4); } lastPos=pl;
      hint-=dt; if(phase==="race"&&hint<=0){ hint=9; const sp=sample(TR,me.s+25), sp0=sample(TR,me.s); const ang=Math.abs(Math.atan2(sp.t.x,sp.t.z)-Math.atan2(sp0.t.x,sp0.t.z)); if(ang>.35&&ang<6){ curveCount++; if(curveCount%2) { msg("🌀 "+T_("Super Kurve!"),1.4); say(T_("Super Kurve!")); } } }
      /* Netz */
      if(o.net&&o.net.connected){ A.nt=(A.nt||0)-dt; if(A.nt<=0){ A.nt=.12; o.net.send({t:"rcPos",s:+me.s.toFixed(2),x:+me.x.toFixed(2),v:+me.vel.toFixed(1),car:o.car,nm:o.playerName||""}); } }
      /* Darstellung */
      for(const c of all()) putCar(c,dt);
      if(me.driver){ Figur.tick(me.driver,dt,{sit:true}); } if(TR.snow){ TR.snow.position.set(me.g.position.x,me.g.position.y-((now/1000*3)%60)+30,me.g.position.z); }
      const sp=sample(TR,me.s), ahead=sample(TR,me.s+8); const back=sp.p.clone().addScaledVector(sp.n,me.x).addScaledVector(sp.t,-8.5); back.y=Math.max(sp.p.y,sample(TR,me.s-8.5).p.y)+3.6;
      cam.position.lerp(back,Math.min(1,dt*5)); const look=ahead.p.clone().addScaledVector(ahead.n,me.x*.7); look.y+=1.2; cam.lookAt(look); cam.fov=62+me.vel*.6+(turbo>0?6:0); cam.updateProjectionMatrix();
      sun.position.set(me.g.position.x+40,80,me.g.position.z+30); sun.target.position.copy(me.g.position);
      if(eng&&engG&&ac){ eng.frequency.setTargetAtTime(48+me.vel*5.5+(turbo>0?25:0),ac.currentTime,.08); engG.gain.setTargetAtTime(phase==="end"?0:.03*VOL.fx(),ac.currentTime,.1); }
      R.render(sc,cam); raf=requestAnimationFrame(loop); };
    /* Ziel und Podest */
    const finish=()=>{ phase="end"; const pl=finishOrder.indexOf(me)+1||place(me); const prize=cfg.taler[Math.min(cfg.taler.length-1,pl-1)]; me.result={place:pl,prize,coins:tal,mode:MATH?"rechnen":"buchstaben"}; if(MATH){ me.result.mathOk=mOk; me.result.mathN=mN; if(mN>=5&&mOk/mN>=.8&&mlvl<4){ me.result.mathLevel=mlvl+1; o.onMathLevel&&o.onMathLevel(mlvl+1); } }
      say(pl===1?T_("Juhu! Du hast gewonnen!"):T_("Ziel! Super gefahren!")); sfx("win"); big.textContent=pl===1?"🏆":"🏁"; setTimeout(()=>{ if(A) podium(pl,prize); },1800); };
    const podium=(pl,prize)=>{ /* Podest-Szene */ const pg=new T.Group(); const p0=TR.P[0].clone().addScaledVector(TR.NL[0],-(TR.HW+12)); pg.position.copy(p0); sc.add(pg);
      const steps=[[0,2.2,0x7b3fe4],[-2.6,1.5,0x1f7ae0],[2.6,1,0xe63946]]; steps.forEach(([x,h,col],i)=>{ const b=new T.Mesh(new T.BoxGeometry(2.5,h,2.5),new T.MeshStandardMaterial({color:col,roughness:.6})); b.position.set(x,h/2,0); pg.add(b);
        const nt=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshBasicMaterial({map:letterTex(T,String(i+1),"#ffd36e")})); nt.position.set(x,h/2,1.26); pg.add(nt); });
      let f=null; if(window.Figur&&o.fig){ f=Figur.build(T,o.fig); const st=steps[Math.min(2,pl-1)]; f.g.position.set(st[0],pl<=3?st[1]:0,pl<=3?0:2.6); if(pl>3) f.g.position.x=5; f.g.scale.setScalar(.9); pg.add(f.g); }
      if(pl===1&&f){ const cup=new T.Group(); const gm=new T.MeshStandardMaterial({color:0xffd36e,metalness:.85,roughness:.2,emissive:0x553300,emissiveIntensity:.25}); const bowl=new T.Mesh(new T.LatheGeometry([[0,0],[.18,.02],[.22,.2],[.16,.32],[.05,.36],[.05,.5],[.14,.56]].map(([r,y])=>new T.Vector2(r,y)),24),gm); bowl.rotation.x=Math.PI; bowl.position.y=.56; cup.add(bowl); const base=new T.Mesh(new T.CylinderGeometry(.12,.15,.08,16),gm); cup.add(base); cup.position.set(0,2.3+2.2,.15); pg.add(cup); f.cup=cup; }
      const conf=[]; for(let i=0;i<80;i++){ const c=new T.Mesh(new T.PlaneGeometry(.12,.2),new T.MeshBasicMaterial({color:[0xff4d6d,0xffd36e,0x5ee6c4,0x7b3fe4,0x1f7ae0][i%5],side:T.DoubleSide})); c.position.set((Math.random()-.5)*8,4+Math.random()*6,(Math.random()-.5)*4); pg.add(c); conf.push({m:c,v:.6+Math.random()}); }
      const pt=sample(TR,0); const camPos=p0.clone().addScaledVector(TR.NL[0],-8.5); camPos.y+=3.4; let t=0; const look=p0.clone(); look.y+=2.2;
      const pod=now2=>{ if(!A) return; const dt=Math.min(.05,(now2-last)/1000); last=now2; t+=dt; if(f){ if(!(f.cheerT>0)) Figur.cheer(f); Figur.tick(f,dt,{}); if(f.cup) f.cup.rotation.y+=dt; }
        for(const c of conf){ c.m.position.y-=c.v*dt; c.m.rotation.x+=dt*3; c.m.rotation.y+=dt*2; if(c.m.position.y<0) c.m.position.y=8; }
        cam.position.lerp(camPos,Math.min(1,dt*2)); cam.lookAt(look); R.render(sc,cam); raf=requestAnimationFrame(pod); };
      cancelAnimationFrame(raf); raf=requestAnimationFrame(pod); big.textContent=""; $(".ctl",d).style.display="none"; turboEl.hidden=true;
      const pn=document.createElement("div"); pn.className="panel"; pn.style.background="transparent"; pn.style.alignItems="flex-end"; pn.innerHTML=`<div class="box" style="max-width:520px"><h2 style="margin:4px 0">${pl===1?"🏆 "+T_("Du hast gewonnen!"):"🏁 "+T_("Platz")+" "+pl+"!"}</h2><p class="sub">${T_("Belohnung")}: 🪙 ${prize} + ${tal} ${T_("von der Strecke")}</p><button class="go" data-back>🧱 ${T_("Zurück in die Welt")}</button><button class="go" data-again style="background:#ffd36e;box-shadow:0 4px 0 #d9a93a">🔁 ${T_("Nochmal fahren")}</button></div>`; d.append(pn);
      say(pl===1?T_("Du stehst ganz oben auf dem Podest!"):T_("Toll gefahren! Du bekommst Mond-Taler."));
      $("[data-back]",pn).onclick=()=>stop(true); $("[data-again]",pn).onclick=()=>{ stop(true,true); }; };
    const stop=(fin,again)=>{ if(!A) return; cancelAnimationFrame(raf); for(const c of all()) sc.remove(c.g); /* Auto-Teile teilen Materialien mit der Block-Welt – nicht freigeben */ removeEventListener("resize",size); removeEventListener("keydown",kd); removeEventListener("keyup",kd); removeEventListener("deviceorientation",ori); clearInterval(mus); try{ ac&&ac.close(); }catch(e){}
      sc.traverse(q=>{ if(q.geometry) q.geometry.dispose(); if(q.material){ (Array.isArray(q.material)?q.material:[q.material]).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } }); R.renderLists&&R.renderLists.dispose(); d.remove(); A=null;
      const res=me.result||{place:null,prize:0,coins:tal}; o.onEnd&&o.onEnd(Object.assign({again:!!again,aborted:!fin},res)); };
    $("[data-x]",d).onclick=()=>stop(false);
    raf=requestAnimationFrame(t=>{ last=t; loop(t); });
    return true; }
  /* Auto-Auswahl (eigene Autos aus dem Spiel, inkl. Mond-Truck) */
  function choose(o){ return new Promise(res=>{ const d=document.createElement("div"); d.className="rc"; d.style.background="radial-gradient(circle at 50% 30%,#4a3fb8,#1d1d4a)";
    d.innerHTML=`<div class="panel" style="background:transparent"><div class="box"><h2 style="margin:4px 0">🏁 ${T_("Autorennen")}</h2><p class="sub">${T_("Wähle dein Auto")} · ${T_("2 Runden gegen 3 Autos")}</p><div class="cars">${o.cars.map((c,i)=>`<button data-c="${c.type}" class="${i===0?"on":""}"><span class="e">${c.e}</span>${c.n}</button>`).join("")}</div><p class="sub">${T_("Modus")}</p><div class="cars"><button data-m="buchstaben" class="on"><span class="e">🔤</span>${T_("Buchstaben")}</button><button data-m="rechnen"><span class="e">🔢</span>${T_("Rechnen")}</button></div><p class="sub">${T_("Strecke")}</p><div class="cars">${Object.entries(TRACKS).map(([k,t],i)=>`<button data-t="${k}" class="${i===0?"on":""}"><span class="e">${t.e}</span>${T_(t.n)}</button>`).join("")}</div><button class="go" data-go>🚦 ${T_("Los geht's!")}</button><button class="go" data-no style="background:#efeaff;box-shadow:none">✕ ${T_("Zurück")}</button></div></div>`;
    document.body.append(d); let pick=o.cars[0].type, trk="stadt", mode="buchstaben"; d.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ mode=b.dataset.m; d.querySelectorAll("[data-m]").forEach(x=>x.classList.toggle("on",x===b)); }); d.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ pick=b.dataset.c; d.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("on",x===b)); });
    d.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ trk=b.dataset.t; d.querySelectorAll("[data-t]").forEach(x=>x.classList.toggle("on",x===b)); });
    d.querySelector("[data-go]").onclick=()=>{ d.remove(); res({car:pick,track:trk,mode}); }; d.querySelector("[data-no]").onclick=()=>{ d.remove(); res(null); }; }); }
  window.Rennen={start,choose,TRACKS,onNet:m=>{ if(A&&A.net) A.net(m); },active:()=>!!A,dbg:()=>A&&A.dbg};
})();
