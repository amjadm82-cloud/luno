/* MynaLingua – Skate-Strasse + Skateshop «super realistisch» (Wunsch Adam, 18.12.2026).
   Alles selbst gebaut (Geometrie + gezeichnete Texturen, keine fremden Modelle, keine Marken) → LIZENZEN.md.
   SkateReal.quality()          → "hoch" | "mittel" | "niedrig" (automatisch nach Gerät, später nach Bildrate)
   SkateReal.street(T,opts)     → Strassen-Bausteine (Segment, Himmel, Licht) für js/skate.js
   SkateReal.board(T,b,st)      → realistisches Board (Kicktails, Griptape, Achsen, drehende Rollen)
   SkateReal.pose(fig,state)    → Skate-Haltung (Knie gebeugt, Arme, Anschieben, Ollie, Lehnen)
   SkateReal.sound()            → Rollgeräusch + Klack beim Landen (WebAudio, leise)
   SkateReal.shop(T,g,R,helpers)→ Skateshop innen: Backstein, Board-Halterungen, Spots, Kleiderständer, Kasse, Poster, Mini-Rampe */
(function(){
  const cache={}; const rnd=(a,b)=>a+Math.random()*(b-a); const pick=a=>a[Math.floor(Math.random()*a.length)];
  function ctex(T,key,w,h,draw,rep){ const k=key+(rep?"@"+rep.join("x"):""); if(cache[k]) return cache[k];
    const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); t.anisotropy=4; return (cache[k]=t); }
  const speck=(x,w,h,n,cols,s)=>{ for(let i=0;i<n;i++){ x.fillStyle=pick(cols); x.fillRect(Math.random()*w,Math.random()*h,s||2,s||2); } };

  /* ---------- Qualität: starkes Gerät = volle Details, schwaches Tablet = weniger ---------- */
  let Q=null;
  function quality(){ if(Q) return Q; try{ const s=localStorage.getItem("skate.q"); if(s&&/^(hoch|mittel|niedrig)$/.test(s)) return (Q=s); }catch(e){}
    const n=navigator.hardwareConcurrency||4, mem=navigator.deviceMemory||4, ua=navigator.userAgent||"", apple=/iPad|iPhone|Macintosh/.test(ua);
    Q=(apple&&n>=4)||(n>=8&&mem>=6)?"hoch":n>=6||mem>=4?"mittel":"niedrig"; return Q; }
  function setQuality(q){ Q=q; try{ localStorage.setItem("skate.q",q); }catch(e){} }

  /* ---------- Texturen ---------- */
  const TX={
    asphalt:(T,rep)=>ctex(T,"asph",512,512,(x,w,h)=>{ x.fillStyle="#4b4f57"; x.fillRect(0,0,w,h); speck(x,w,h,9000,["#41454c","#565b63","#5e626a","#3b3e44","#6a6e75"],2);
      for(let i=0;i<5;i++){ x.fillStyle="rgba(30,32,36,.25)"; x.fillRect(rnd(0,w),rnd(0,h),rnd(30,90),rnd(20,60)); } // Flicken
      x.strokeStyle="rgba(25,25,28,.55)"; x.lineWidth=1.2; for(let i=0;i<6;i++){ x.beginPath(); let px=rnd(0,w), py=rnd(0,h); x.moveTo(px,py); for(let k=0;k<6;k++){ px+=rnd(-18,18); py+=rnd(4,20); x.lineTo(px,py); } x.stroke(); } // Risse
      // Markierung (Strasse 7.6 m breit = 512 px): Randlinien durchgezogen, Spurlinien gestrichelt, gelbe Mittellinie doppelt
      const m=v=>v/7.6*w; x.fillStyle="rgba(240,240,235,.92)"; x.fillRect(m(.35),0,m(.12),h); x.fillRect(w-m(.47),0,m(.12),h);
      for(const lx of [m(2.7),m(4.9)]) for(let y=0;y<h;y+=128){ x.fillRect(lx-m(.06),y,m(.12),70); }
      speck(x,w,h,1500,["rgba(0,0,0,.18)"],2); },rep),
    gehweg:(T,rep)=>ctex(T,"gehweg",256,256,(x,w,h)=>{ x.fillStyle="#b9b4aa"; x.fillRect(0,0,w,h); speck(x,w,h,3000,["#aaa59b","#c6c1b7","#a19c93"],2); x.strokeStyle="#8e897f"; x.lineWidth=2; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(0,i*64); x.lineTo(w,i*64); x.moveTo(i*64,0); x.lineTo(i*64,h); x.stroke(); } },rep),
    stein:(T,rep)=>ctex(T,"stein",128,128,(x,w,h)=>{ x.fillStyle="#9c9a96"; x.fillRect(0,0,w,h); speck(x,w,h,1500,["#8b8985","#b0aeaa","#7d7b77"],2); },rep),
    backstein:(T,rep,farbe)=>ctex(T,"bs"+(farbe||""),256,256,(x,w,h)=>{ x.fillStyle="#cfc6b6"; x.fillRect(0,0,w,h); const bc=farbe||"#9b4a34";
      for(let r=0;r<16;r++) for(let k=-1;k<5;k++){ const bx=k*64+(r%2)*32+2, by=r*16+2; x.fillStyle=bc; x.fillRect(bx,by,60,12); x.fillStyle=`rgba(${Math.random()<.5?0:60},${Math.random()<.5?0:30},0,${rnd(.04,.12)})`; x.fillRect(bx,by,60,12); }
      speck(x,w,h,2500,["rgba(0,0,0,.12)","rgba(255,255,255,.08)"],2); },rep),
    putz:(T,farbe)=>ctex(T,"putz"+farbe,256,256,(x,w,h)=>{ x.fillStyle=farbe; x.fillRect(0,0,w,h); speck(x,w,h,6000,["rgba(0,0,0,.05)","rgba(255,255,255,.06)","rgba(0,0,0,.08)"],2); }),
    holzwand:(T,farbe)=>ctex(T,"hw"+farbe,256,256,(x,w,h)=>{ x.fillStyle=farbe; x.fillRect(0,0,w,h); for(let i=0;i<16;i++){ x.fillStyle=i%2?"rgba(0,0,0,.08)":"rgba(255,255,255,.05)"; x.fillRect(0,i*16,w,15); x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(0,i*16+15,w,1); } speck(x,w,h,1500,["rgba(60,30,10,.12)"],3); }),
    ziegel:(T,farbe,rep)=>ctex(T,"zg"+farbe,256,256,(x,w,h)=>{ x.fillStyle="#3a2620"; x.fillRect(0,0,w,h); for(let r=0;r<12;r++) for(let k=-1;k<9;k++){ const bx=k*32+(r%2)*16, by=r*22; const g=x.createLinearGradient(0,by,0,by+22); g.addColorStop(0,farbe); g.addColorStop(1,"rgba(40,20,15,1)"); x.fillStyle=g; x.beginPath(); x.moveTo(bx+1,by); x.lineTo(bx+31,by); x.lineTo(bx+31,by+16); x.quadraticCurveTo(bx+16,by+24,bx+1,by+16); x.fill(); } },rep),
    laub:(T,farbe)=>ctex(T,"laub"+farbe,256,256,(x,w,h)=>{ x.fillStyle=farbe; x.fillRect(0,0,w,h); for(let i=0;i<2200;i++){ const c=new (window.THREE.Color)(farbe).offsetHSL(rnd(-.03,.03),rnd(-.1,.1),rnd(-.16,.12)); x.fillStyle=c.getStyle(); x.beginPath(); x.ellipse(rnd(0,w),rnd(0,h),rnd(2,6),rnd(1.5,4),rnd(0,3),0,7); x.fill(); } }),
    rinde:(T)=>ctex(T,"rinde",64,128,(x,w,h)=>{ x.fillStyle="#5a4130"; x.fillRect(0,0,w,h); for(let i=0;i<40;i++){ x.strokeStyle=pick(["#3e2c20","#6e523e"]); x.lineWidth=rnd(1,3); x.beginPath(); const px=rnd(0,w); x.moveTo(px,0); x.lineTo(px+rnd(-5,5),h); x.stroke(); } }),
    grip:(T)=>ctex(T,"grip",256,64,(x,w,h)=>{ x.fillStyle="#1d1e21"; x.fillRect(0,0,w,h); speck(x,w,h,5000,["#2b2c30","#101113","#35363a"],1); }),
    holz:(T)=>ctex(T,"holz",256,256,(x,w,h)=>{ x.fillStyle="#c79a62"; x.fillRect(0,0,w,h); for(let i=0;i<70;i++){ x.strokeStyle=pick(["rgba(120,70,30,.25)","rgba(255,230,190,.2)"]); x.lineWidth=rnd(.6,2); x.beginPath(); const y=rnd(0,h); x.moveTo(0,y); x.bezierCurveTo(w*.3,y+rnd(-5,5),w*.6,y+rnd(-5,5),w,y); x.stroke(); } for(let i=0;i<8;i++){ x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(0,i*32,w,1); } }),
    licht:(T)=>ctex(T,"lichtfleck",128,128,(x,w,h)=>{ const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,"rgba(255,214,140,.85)"); g.addColorStop(.5,"rgba(255,190,110,.3)"); g.addColorStop(1,"rgba(255,180,100,0)"); x.fillStyle=g; x.fillRect(0,0,w,h); }),
    wolke:(T)=>ctex(T,"wolke",256,128,(x,w,h)=>{ for(let i=0;i<26;i++){ const cx=rnd(50,206), cy=rnd(55,85), r=rnd(18,40); const g=x.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,"rgba(255,255,255,.9)"); g.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); } }),
    gully:(T)=>ctex(T,"gully",128,128,(x,w,h)=>{ x.clearRect(0,0,w,h); x.fillStyle="#2c2e31"; x.beginPath(); x.arc(64,64,62,0,7); x.fill(); x.strokeStyle="#4a4d52"; x.lineWidth=5; for(let r=16;r<60;r+=11){ x.beginPath(); x.arc(64,64,r,0,7); x.stroke(); } x.lineWidth=3; for(let a=0;a<8;a++){ x.beginPath(); x.moveTo(64,64); x.lineTo(64+Math.cos(a*.785)*60,64+Math.sin(a*.785)*60); x.stroke(); } })
  };

  /* Fassade: gezeichnete Fenster mit Rahmen und Spiegelung, Laden im Erdgeschoss mit Fantasie-Namen */
  const LADEN=[["Rollbrett-Ecke","🛹"],["Bäckerei Sonnenkorn","🥐"],["Blumen Lilo","💐"],["Café Wolke","☕"],["Buchwurm","📚"],["Eis-Insel","🍦"],["Velo Flitz","🚲"],["Spielkiste","🧸"],["Obst Fritz","🍎"],["Schuh Hüpf","👟"]];
  function fassade(T,typ,farbe,abend,variante,breite,stock){ const key=["fs",typ,farbe,abend?1:0,variante,breite,stock].join(":");
    if(cache[key]) return cache[key]; const W=512, H=Math.round(512*stock*3.1/breite), c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
    const e=document.createElement("canvas"); e.width=W; e.height=H; const ex=e.getContext("2d"); ex.fillStyle="#000"; ex.fillRect(0,0,W,H);
    // Grund
    const grund=typ==="backstein"?TX.backstein(T,null,farbe).image:typ==="holz"?TX.holzwand(T,farbe).image:TX.putz(T,farbe).image; const pat=x.createPattern(grund,"repeat"); x.fillStyle=pat; x.fillRect(0,0,W,H);
    const px=W/breite, fh=H/stock; // Pixel pro Meter, Stockwerkhöhe
    // Gesims zwischen den Stockwerken
    x.fillStyle="rgba(255,255,255,.35)"; for(let s=1;s<stock;s++) x.fillRect(0,H-s*fh-4,W,6); x.fillStyle="rgba(0,0,0,.18)"; for(let s=1;s<stock;s++) x.fillRect(0,H-s*fh+2,W,3);
    const n=Math.max(2,Math.round(breite/2.3)), fw=px*1.05, fhh=fh*.5;
    for(let s=1;s<stock;s++) for(let i=0;i<n;i++){ const cx=(i+.5)*W/n, y0=H-(s+1)*fh+fh*.25;
      x.fillStyle="#f3f0ea"; x.fillRect(cx-fw/2-6,y0-6,fw+12,fhh+12); // Rahmen
      const g=x.createLinearGradient(cx-fw/2,y0,cx+fw/2,y0+fhh); if(abend){ g.addColorStop(0,"#3a3550"); g.addColorStop(1,"#1d1a2a"); } else { g.addColorStop(0,"#bfe3f7"); g.addColorStop(.45,"#6e9fbf"); g.addColorStop(.55,"#e9f6ff"); g.addColorStop(1,"#4a6f8a"); }
      x.fillStyle=g; x.fillRect(cx-fw/2,y0,fw,fhh); // Glas mit Spiegelung
      const lit=abend&&Math.random()<.6; if(lit){ const gl=x.createLinearGradient(0,y0,0,y0+fhh); gl.addColorStop(0,"#ffd98a"); gl.addColorStop(1,"#f0a54a"); x.fillStyle=gl; x.fillRect(cx-fw/2,y0,fw,fhh); ex.fillStyle="#ffcf7a"; ex.fillRect(cx-fw/2,y0,fw,fhh); }
      x.fillStyle="#f3f0ea"; x.fillRect(cx-3,y0,6,fhh); x.fillRect(cx-fw/2,y0+fhh*.38,fw,5); // Fensterkreuz
      x.fillStyle="rgba(255,255,255,.25)"; x.beginPath(); x.moveTo(cx-fw/2+4,y0+fhh-4); x.lineTo(cx-fw/2+fw*.35,y0+4); x.lineTo(cx-fw/2+fw*.5,y0+4); x.lineTo(cx-fw/2+fw*.15,y0+fhh-4); x.fill(); // Glanzstreifen
      x.fillStyle="#d8d3ca"; x.fillRect(cx-fw/2-10,y0+fhh+6,fw+20,8); x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(cx-fw/2-10,y0+fhh+14,fw+20,3); // Sims
      if(variante%3===1){ x.fillStyle=["#2f5d50","#6b2f2f","#3b4f7a"][variante%3]; x.fillRect(cx-fw/2-px*.45,y0-4,px*.38,fhh+8); x.fillRect(cx+fw/2+px*.07,y0-4,px*.38,fhh+8); x.fillStyle="rgba(0,0,0,.25)"; for(let k=0;k<6;k++){ x.fillRect(cx-fw/2-px*.45,y0+k*fhh/6,px*.38,2); x.fillRect(cx+fw/2+px*.07,y0+k*fhh/6,px*.38,2); } } // Fensterläden
    }
    // Erdgeschoss: Laden mit Schaufenster, Tür und Namensschild
    const [name,ic]=LADEN[variante%LADEN.length], y0=H-fh; x.fillStyle="#2a2b30"; x.fillRect(0,y0,W,fh); const sch=x.createLinearGradient(0,y0+fh*.3,0,H); if(abend){ sch.addColorStop(0,"#ffe2a6"); sch.addColorStop(1,"#d9944a"); } else { sch.addColorStop(0,"#a9d6ee"); sch.addColorStop(.5,"#e9f7ff"); sch.addColorStop(1,"#6f97b3"); }
    x.fillStyle=sch; x.fillRect(W*.06,y0+fh*.3,W*.52,fh*.62); x.fillStyle="#555"; x.fillRect(W*.06+W*.26-3,y0+fh*.3,6,fh*.62);
    if(abend){ ex.fillStyle="#d9a25a"; ex.fillRect(W*.06,y0+fh*.3,W*.52,fh*.62); }
    x.font=`${Math.round(fh*.22)}px serif`; x.textAlign="center"; x.textBaseline="middle"; for(let k=0;k<3;k++) x.fillText(ic,W*.06+W*.52*(k+.5)/3,y0+fh*.72);
    x.fillStyle="#5a3a22"; x.fillRect(W*.68,y0+fh*.25,W*.22,fh*.75); x.fillStyle=sch; x.fillRect(W*.7,y0+fh*.3,W*.18,fh*.35); x.fillStyle="#e6c35c"; x.beginPath(); x.arc(W*.86,y0+fh*.72,5,0,7); x.fill();
    x.fillStyle="#f6f1e4"; x.fillRect(W*.04,y0+fh*.04,W*.9,fh*.2); x.fillStyle="#2a2b30"; x.font=`700 ${Math.round(fh*.14)}px system-ui,sans-serif`; x.fillText(ic+" "+name,W*.49,y0+fh*.14);
    if(abend){ ex.fillStyle="#605040"; ex.fillRect(W*.04,y0+fh*.04,W*.9,fh*.2); }
    const t=new T.CanvasTexture(c), te=new T.CanvasTexture(e); t.anisotropy=te.anisotropy=4; return (cache[key]={map:t,emissive:te}); }

  /* ---------- Bausteine ---------- */
  function mat(T,o){ return new T.MeshStandardMaterial(Object.assign({roughness:.7},o)); }
  const GEO={};
  function baum(T,hoehe,farbe){ const g=new T.Group(); const tk=new T.Mesh(GEO.stamm||(GEO.stamm=new T.CylinderGeometry(.12,.2,1,8)),GEO.rindeM||(GEO.rindeM=mat(T,{map:TX.rinde(T),roughness:.95}))); tk.scale.y=hoehe*.45; tk.position.y=hoehe*.225; tk.castShadow=true; g.add(tk);
    if(!GEO.krone){ const gg=new T.SphereGeometry(1,14,10), p=gg.attributes.position; for(let i=0;i<p.count;i++){ const v=new T.Vector3().fromBufferAttribute(p,i); const n=Math.sin(v.x*5.1)*Math.cos(v.y*4.3)*Math.sin(v.z*4.7); v.multiplyScalar(1+n*.09); p.setXYZ(i,v.x,v.y,v.z); } gg.computeVertexNormals(); GEO.krone=gg; }
    const lm=GEO["laub"+farbe]||(GEO["laub"+farbe]=mat(T,{map:TX.laub(T,farbe),roughness:.9}));
    for(let i=0;i<7;i++){ const k=new T.Mesh(GEO.krone,lm); const s=hoehe*rnd(.17,.25); k.scale.set(s,s*rnd(.8,1),s); k.position.set(rnd(-.5,.5)*hoehe*.18,hoehe*rnd(.62,.85),rnd(-.5,.5)*hoehe*.18); k.rotation.set(rnd(0,3),rnd(0,3),0); k.castShadow=true; g.add(k); } return g; }
  function laterne(T,abend){ const g=new T.Group(), metall=GEO.lat||(GEO.lat=mat(T,{color:0x2b2f36,metalness:.6,roughness:.4}));
    const p=new T.Mesh(new T.CylinderGeometry(.06,.1,4.6,8),metall); p.position.y=2.3; g.add(p); const arm=new T.Mesh(new T.BoxGeometry(.06,.06,1.1),metall); arm.position.set(0,4.55,.5); g.add(arm);
    const kopf=new T.Mesh(new T.CylinderGeometry(.08,.32,.22,10),metall); kopf.position.set(0,4.45,1.0); g.add(kopf);
    const glas=new T.Mesh(new T.CircleGeometry(.26,12),GEO["glas"+abend]||(GEO["glas"+abend]=new T.MeshBasicMaterial({color:abend?0xffe2a0:0xd7d9d4}))); glas.rotation.x=Math.PI/2; glas.position.set(0,4.33,1.0); g.add(glas);
    if(abend){ const fl=new T.Mesh(new T.PlaneGeometry(5,5),GEO.fleck||(GEO.fleck=new T.MeshBasicMaterial({map:TX.licht(T),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))); fl.rotation.x=-Math.PI/2; fl.position.set(0,.03,1.0); g.add(fl); } return g; }
  function ampel(T,abend){ const g=new T.Group(), m=GEO.lat||mat(T,{color:0x2b2f36}); const p=new T.Mesh(new T.CylinderGeometry(.06,.07,3.2,8),m); p.position.y=1.6; g.add(p);
    const k=new T.Mesh(new T.BoxGeometry(.32,.9,.25),matCache(T,"ampelk",{color:0x1e2024,roughness:.5})); k.position.set(0,3.1,0); g.add(k); const farben=[0xd7263d,0xffb703,0x2fb84a], an=Math.floor(Math.random()*3);
    farben.forEach((c,i)=>{ const l=new T.Mesh(new T.CircleGeometry(.09,12),new T.MeshBasicMaterial({color:i===an?c:new T.Color(c).multiplyScalar(.18)})); l.position.set(0,3.38-i*.28,.13); g.add(l); const s=new T.Mesh(new T.BoxGeometry(.24,.04,.1),m); s.position.set(0,3.48-i*.28,.17); g.add(s); }); return g; }
  function schild(T,art){ const g=new T.Group(); const p=new T.Mesh(new T.CylinderGeometry(.04,.04,2.6,8),matCache(T,"stange",{color:0x9aa0a8,metalness:.7,roughness:.3})); p.position.y=1.3; g.add(p);
    const tx=ctex(T,"schild"+art,128,128,(x,w,h)=>{ if(art==="zebra"){ x.fillStyle="#1f5fbf"; x.fillRect(4,4,w-8,h-8); x.fillStyle="#fff"; x.beginPath(); x.moveTo(64,14); x.lineTo(114,104); x.lineTo(14,104); x.fill(); x.fillStyle="#111"; x.font="54px serif"; x.textAlign="center"; x.fillText("🚶",64,92); }
      else { x.fillStyle="#fff"; x.beginPath(); x.arc(64,64,60,0,7); x.fill(); x.strokeStyle="#d7263d"; x.lineWidth=14; x.beginPath(); x.arc(64,64,52,0,7); x.stroke(); x.fillStyle="#111"; x.font="900 48px system-ui"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("30",64,68); } });
    const s=new T.Mesh(art==="zebra"?new T.PlaneGeometry(.6,.6):new T.CircleGeometry(.32,20),new T.MeshStandardMaterial({map:tx,roughness:.4,side:T.DoubleSide,transparent:true})); s.position.y=2.45; g.add(s); return g; }
  function bank(T){ const g=new T.Group(), hz=matCache(T,"holz",{map:TX.holz(T),roughness:.6}), me=GEO.lat||mat(T,{color:0x2b2f36});
    for(let i=0;i<4;i++){ const b=new T.Mesh(new T.BoxGeometry(1.8,.05,.11),hz); b.position.set(0,.45,-.18+i*.12); g.add(b); } for(let i=0;i<2;i++){ const b=new T.Mesh(new T.BoxGeometry(1.8,.11,.04),hz); b.position.set(0,.65+i*.16,.24); b.rotation.x=-.15; g.add(b); }
    for(const sx of [-.75,.75]){ const l=new T.Mesh(new T.BoxGeometry(.06,.45,.5),me); l.position.set(sx,.23,0); g.add(l); } g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
  function briefkasten(T){ const g=new T.Group(), gelb=matCache(T,"gelb",{color:0xffc61a,roughness:.35,metalness:.2}); const k=new T.Mesh(new T.BoxGeometry(.45,.6,.35),gelb); k.position.y=.95; g.add(k); const d=new T.Mesh(new T.CylinderGeometry(.175,.175,.45,12,1,false,0,Math.PI),gelb); d.rotation.z=Math.PI/2; d.position.y=1.25; g.add(d);
    const sl=new T.Mesh(new T.BoxGeometry(.3,.04,.02),matCache(T,"schwarz",{color:0x222})); sl.position.set(0,1.05,.18); g.add(sl); const p=new T.Mesh(new T.CylinderGeometry(.04,.04,.65,8),matCache(T,"grau",{color:0x555,metalness:.6})); p.position.y=.33; g.add(p); return g; }
  function hecke(T,l){ const m=new T.Mesh(new T.BoxGeometry(.7,.9,l),GEO.heckeM||(GEO.heckeM=mat(T,{map:TX.laub(T,"#3d7a35"),roughness:.95}))); m.position.y=.45; m.castShadow=true; return m; }
  /* Skate-Elemente am Strassenrand */
  function rail(T){ const g=new T.Group(), me=matCache(T,"chrom",{color:0xc9ced6,metalness:.9,roughness:.25}); const r=new T.Mesh(new T.CylinderGeometry(.04,.04,4,10),me); r.rotation.x=Math.PI/2; r.position.y=.55; g.add(r); for(const z of [-1.6,1.6]){ const p=new T.Mesh(new T.CylinderGeometry(.04,.04,.55,8),me); p.position.set(0,.27,z); g.add(p); } return g; }
  function ledge(T){ const g=new T.Group(); const b=new T.Mesh(new T.BoxGeometry(.8,.45,3.4),matCache(T,"stein",{map:TX.stein(T),roughness:.8})); b.position.y=.225; b.castShadow=b.receiveShadow=true; g.add(b); const k=new T.Mesh(new T.BoxGeometry(.06,.06,3.4),matCache(T,"chrom",{color:0xc9ced6,metalness:.9,roughness:.25})); k.position.set(.38,.45,0); g.add(k); return g; }
  function quarter(T,breite){ const g=new T.Group(); const R=1.3;
    const s2=new T.Shape(); s2.moveTo(0,0); const N=12; for(let i=0;i<=N;i++){ const a=i/N*Math.PI/2; s2.lineTo(R-Math.cos(a)*R, R-Math.sin(a)*R+0); } s2.lineTo(0,0);
    const geo=new T.ExtrudeGeometry(s2,{depth:breite,bevelEnabled:false}); geo.translate(-R,0,-breite/2); const m=new T.Mesh(geo,matCache(T,"rampe",{map:TX.holz(T),roughness:.55})); m.castShadow=m.receiveShadow=true; g.add(m);
    const cp=new T.Mesh(new T.CylinderGeometry(.035,.035,breite,8),matCache(T,"chrom",{color:0xc9ced6,metalness:.9,roughness:.25})); cp.rotation.x=Math.PI/2; cp.position.set(-R,R,0); g.add(cp);
    const deck=new T.Mesh(new T.BoxGeometry(.6,.05,breite),m.material); deck.position.set(-R-.3,R-.025,0); deck.castShadow=true; g.add(deck); const wand=new T.Mesh(new T.BoxGeometry(.05,R,breite),m.material); wand.position.set(-R-.58,R/2,0); g.add(wand); return g; }

  /* Statische Teile eines Segments zusammenfassen (gleiches Material → ein Mesh): viel weniger Zeichenaufrufe, flüssig auf dem Tablet */
  function mergeStatic(T,g){ g.updateMatrixWorld(true); const gruppen=new Map(), inv=new T.Matrix4().copy(g.matrixWorld).invert();
    g.traverse(o=>{ if(!o.isMesh||Array.isArray(o.material)||o.userData.keep) return; const m=o.material;
      const sig=[m.type,m.color&&m.color.getHex(),m.map&&m.map.uuid,m.emissiveMap&&m.emissiveMap.uuid,m.emissive&&m.emissive.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.transparent,m.opacity,m.blending,m.side,m.vertexColors].join("|");
      if(!gruppen.has(sig)) gruppen.set(sig,{m,liste:[]}); gruppen.get(sig).liste.push(o); });
    for(const {m,liste} of gruppen.values()){ if(liste.length<2) continue; const pos=[], nor=[], uv=[]; let schatten=false, empf=false;
      for(const o of liste){ let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld); geo.applyMatrix4(mt);
        const P=geo.attributes.position, N=geo.attributes.normal, U=geo.attributes.uv; for(let i=0;i<P.count;i++){ pos.push(P.getX(i),P.getY(i),P.getZ(i)); if(N) nor.push(N.getX(i),N.getY(i),N.getZ(i)); else nor.push(0,1,0); if(U) uv.push(U.getX(i),U.getY(i)); else uv.push(0,0); }
        geo.dispose(); schatten=schatten||o.castShadow; empf=empf||o.receiveShadow; o.parent.remove(o); }
      const bg=new T.BufferGeometry(); bg.setAttribute("position",new T.Float32BufferAttribute(pos,3)); bg.setAttribute("normal",new T.Float32BufferAttribute(nor,3)); bg.setAttribute("uv",new T.Float32BufferAttribute(uv,2)); bg.computeBoundingSphere();
      const mesh=new T.Mesh(bg,m); mesh.castShadow=schatten; mesh.receiveShadow=empf; g.add(mesh); }
    return g; }
  const MATC={}; const matCache=(T,key,o)=>MATC[key]||(MATC[key]=mat(T,o));
  /* ---------- Strasse ---------- */
  function street(T,o){ const LANE=o.LANE, SEG=o.SEG, abend=!!o.abend, q=quality(); const rw=LANE*3+1;
    const roadM=mat(T,{map:TX.asphalt(T,[1,SEG/7.6]),roughness:.92}), walkM=mat(T,{map:TX.gehweg(T,[3/2,SEG/2]),roughness:.9}), curbM=mat(T,{map:TX.stein(T),roughness:.8});
    const zebraM=new T.MeshStandardMaterial({color:0xf2f2ee,roughness:.6,transparent:true,opacity:.95}), gullyM=new T.MeshStandardMaterial({map:TX.gully(T),transparent:true,roughness:.6,metalness:.4});
    const FAS=[["putz","#e8dcc4"],["putz","#d9a77a"],["putz","#b7c9c2"],["backstein","#9b4a34"],["backstein","#7a3e2e"],["holz","#8a6a4a"],["putz","#efe6d2"],["putz","#c7a2a8"]], ROOF=["#9c4a32","#6b3a2e","#4b4f5a","#8a3b2b"];
    const hausZahl=q==="niedrig"?2:3, propsAn=q!=="niedrig";
    function haus(s,zc,breite,stock,v){ const g=new T.Group(); const [typ,farbe]=pick(FAS), H=stock*3.1, D=9.5, f=fassade(T,typ,farbe,abend,v,breite,stock);
      const wand=matCache(T,"wand"+typ+farbe,{map:typ==="backstein"?TX.backstein(T,[2,3],farbe):typ==="holz"?TX.holzwand(T,farbe):TX.putz(T,farbe),roughness:.9});
      const k=new T.Mesh(new T.BoxGeometry(D,H,breite),wand); k.position.set(s*(rw/2+3+.2+D/2),H/2,zc); k.castShadow=k.receiveShadow=true; g.add(k);
      const front=new T.Mesh(new T.PlaneGeometry(breite,H),new T.MeshStandardMaterial({map:f.map,emissiveMap:abend?f.emissive:null,emissive:abend?0xffffff:0x000000,emissiveIntensity:abend?.9:0,roughness:.55,metalness:.05}));
      front.position.set(s*(rw/2+3+.19),H/2,zc); front.rotation.y=-s*Math.PI/2; front.receiveShadow=true; g.add(front);
      // Dach mit Ziegeln (Satteldach, First parallel zur Strasse) + Kamin
      const rh=breite*.32, sh=new T.Shape(); sh.moveTo(-D/2-.3,0); sh.lineTo(D/2+.3,0); sh.lineTo(0,rh); sh.lineTo(-D/2-.3,0);
      const dg=new T.ExtrudeGeometry(sh,{depth:breite+.4,bevelEnabled:false}); dg.translate(0,0,-(breite+.4)/2); const rf=pick(ROOF); const roof=new T.Mesh(dg,matCache(T,"dach"+rf,{map:TX.ziegel(T,rf,[2,2]),roughness:.8})); roof.position.set(k.position.x,H,zc); roof.castShadow=true; g.add(roof);
      if(Math.random()<.6){ const ka=new T.Mesh(new T.BoxGeometry(.6,1.4,.6),matCache(T,"kamin",{map:TX.backstein(T,[1,1]),roughness:.9})); ka.position.set(k.position.x+rnd(-2,2),H+rh*.6,zc+rnd(-breite/4,breite/4)); g.add(ka); }
      // Balkone mit Geländer
      if(propsAn&&stock>=3) for(let st=1;st<stock;st+=pick([1,2])){ const b=new T.Mesh(new T.BoxGeometry(.9,.12,breite*.42),matCache(T,"balkon",{color:0xd8d3ca,roughness:.7})); b.position.set(s*(rw/2+3+.19-.45),st*3.1+.25,zc+(v%2?1:-1)*breite*.18); b.castShadow=true; g.add(b);
        const gel=new T.Mesh(new T.BoxGeometry(.04,.9,breite*.42),GEO.gel||(GEO.gel=new T.MeshStandardMaterial({color:0x22252b,metalness:.6,roughness:.4,transparent:true,opacity:.55}))); gel.position.set(b.position.x-s*.44,b.position.y+.5,b.position.z); g.add(gel); }
      // Markise über dem Laden
      const mt=ctex(T,"markise"+v%4,64,64,(x,w,h)=>{ const c=["#c0392b","#2f6fd6","#2f8a5a","#d98a1a"][v%4]; for(let i=0;i<8;i++){ x.fillStyle=i%2?c:"#f6f1e4"; x.fillRect(i*8,0,8,h); } });
      const mk=new T.Mesh(new T.BoxGeometry(1.2,.06,breite*.55),matCache(T,"mk"+v%4,{map:mt,roughness:.8})); mk.position.set(s*(rw/2+3+.19-.6),2.55,zc-breite*.13); mk.rotation.z=s*.32; mk.castShadow=true; g.add(mk);
      return g; }
    function segment(z){ const g=new T.Group(); const r=new T.Mesh(new T.BoxGeometry(rw,.3,SEG),roadM); r.position.y=-.15; r.receiveShadow=true; g.add(r);
      // Zebrastreifen + Gullydeckel
      const zb=new T.Group(); for(let i=0;i<8;i++){ const st=new T.Mesh(new T.PlaneGeometry(.55,3),zebraM); st.rotation.x=-Math.PI/2; st.position.set(-rw/2+.7+i*.93,.012,0); st.receiveShadow=true; zb.add(st); } zb.position.z=-SEG/2+4; g.add(zb);
      for(const gz of [-SEG/4,SEG/4]){ const gd=new T.Mesh(new T.CircleGeometry(.4,20),gullyM); gd.rotation.x=-Math.PI/2; gd.position.set(pick([-1,1])*LANE*.5,.013,gz); g.add(gd); }
      for(const s of [-1,1]){ // Randstein + Gehweg
        const rs=new T.Mesh(new T.BoxGeometry(.25,.32,SEG),curbM); rs.position.set(s*(rw/2+.125),0,0); rs.receiveShadow=true; g.add(rs);
        const wk=new T.Mesh(new T.BoxGeometry(3,.3,SEG),walkM); wk.position.set(s*(rw/2+.25+1.5),-.01,0); wk.receiveShadow=true; g.add(wk);
        // Häuser (zufällige Breiten, 2–4 Stockwerke), eine Lücke als Skate-Platz
        const luecke=Math.random()<.5?Math.floor(Math.random()*hausZahl):-1; let zz=-SEG/2;
        for(let i=0;i<hausZahl;i++){ const b=SEG/hausZahl; if(i!==luecke) g.add(haus(s,zz+b/2,b-.3,2+Math.floor(Math.random()*3),Math.floor(Math.random()*40)));
          else { const pl=new T.Mesh(new T.BoxGeometry(9,.3,b),curbM); pl.position.set(s*(rw/2+3+4.5),-.01,zz+b/2); pl.receiveShadow=true; g.add(pl);
            const qp=quarter(T,3); qp.position.set(s*(rw/2+3+6),0,zz+b/2); qp.rotation.y=s>0?Math.PI:0; g.add(qp); const le=ledge(T); le.position.set(s*(rw/2+3+2.2),0,zz+b/2-3); g.add(le); const ra=rail(T); ra.position.set(s*(rw/2+3+3.6),0,zz+b/2+3); g.add(ra);
            if(propsAn){ const h=hecke(T,b-1); h.position.set(s*(rw/2+3+8.4),0,zz+b/2); g.add(h); } }
          zz+=b; }
        // Strassenmöbel
        for(let i=0;i<3;i++){ const l=laterne(T,abend); l.position.set(s*(rw/2+.55),0,-SEG/2+8+i*16); l.rotation.y=s>0?-Math.PI/2:Math.PI/2; g.add(l); }
        for(let i=0;i<(propsAn?3:2);i++){ const t=baum(T,rnd(5,7),pick(["#3f7f3a","#4d8a34","#356b3a"])); t.position.set(s*(rw/2+1.9),0,-SEG/2+16+i*16+rnd(-1.5,1.5)); g.add(t); }
        if(propsAn){ const bk=bank(T); bk.position.set(s*(rw/2+2.6),0,-SEG/2+12); bk.rotation.y=s>0?-Math.PI/2:Math.PI/2; g.add(bk);
          const bf=briefkasten(T); bf.position.set(s*(rw/2+2.7),0,SEG/2-10); bf.rotation.y=s>0?-Math.PI/2:Math.PI/2; g.add(bf);
          const am=ampel(T,abend); am.position.set(s*(rw/2+.45),0,-SEG/2+2.2); am.rotation.y=s>0?-Math.PI/2:Math.PI/2; g.add(am);
          const sc=schild(T,Math.random()<.5?"zebra":"30"); sc.position.set(s*(rw/2+.45),0,-SEG/2+6.5); sc.rotation.y=s>0?-Math.PI/2:Math.PI/2; g.add(sc); }
      }
      mergeStatic(T,g); g.position.z=z; return g; }
    return { segment }; }

  /* Himmel mit Verlauf, Sonne, Wolken, Nebel; Licht mit weichen Schatten */
  function himmel(T,sc,abend,R){ const q=quality(); const top=abend?new T.Color(0x2c2f6b):new T.Color(0x3f86d6), mid=abend?new T.Color(0xc4687a):new T.Color(0x8cc4ef), hor=abend?new T.Color(0xffb27a):new T.Color(0xdcecf5);
    const geo=new T.SphereGeometry(300,24,16), col=[]; const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const h=p.getY(i)/300; const c=h>.25?mid.clone().lerp(top,Math.min(1,(h-.25)/.6)):hor.clone().lerp(mid,Math.max(0,h/.25)); col.push(c.r,c.g,c.b); }
    geo.setAttribute("color",new T.Float32BufferAttribute(col,3)); const dome=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false})); sc.add(dome);
    sc.background=hor.clone(); sc.fog=new T.Fog(hor.clone(),60,abend?170:210);
    const sonne=new T.Sprite(new T.SpriteMaterial({map:ctex(T,"sonne"+abend,128,128,(x,w,h)=>{ const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,abend?"rgba(255,210,150,1)":"rgba(255,255,240,1)"); g.addColorStop(.25,abend?"rgba(255,170,90,.9)":"rgba(255,250,220,.9)"); g.addColorStop(1,"rgba(255,220,160,0)"); x.fillStyle=g; x.fillRect(0,0,w,h); }),fog:false,depthWrite:false}));
    sonne.scale.set(60,60,1); dome.add(sonne); sonne.position.set(-90,abend?22:70,240);
    const wolken=[]; const wm=new T.SpriteMaterial({map:TX.wolke(T),fog:false,depthWrite:false,transparent:true,opacity:abend?.55:.9,color:abend?0xffc9a8:0xffffff}); for(let i=0;i<(q==="niedrig"?5:10);i++){ const w=new T.Sprite(wm); const s=rnd(40,80); w.scale.set(s,s/2,1); w.position.set(rnd(-200,200),rnd(35,80),rnd(120,280)); dome.add(w); wolken.push(w); }
    const hemi=new T.HemisphereLight(abend?0xffc9a0:0xdcefff,abend?0x3a3350:0x6b6a5a,abend?.55:.75); sc.add(hemi);
    const sun=new T.DirectionalLight(abend?0xffa66a:0xfff4e0,abend?.75:1.05); sun.castShadow=q!=="niedrig"; sun.shadow.mapSize.set(q==="hoch"?2048:1024,q==="hoch"?2048:1024); sun.shadow.radius=4; sun.shadow.bias=-.0005;
    const shc=sun.shadow.camera; shc.left=-16; shc.right=16; shc.top=16; shc.bottom=-16; shc.near=1; shc.far=90; sc.add(sun,sun.target);
    if(R){ R.shadowMap.enabled=q!=="niedrig"; R.shadowMap.type=T.PCFSoftShadowMap; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=abend?1.05:1.12; }
    return { dome, sun, update(px,pz){ dome.position.set(px,0,pz); sun.position.set(px-22,34,pz+14); sun.target.position.set(px,0,pz+6); } }; }

  /* ---------- Board ---------- */
  function board(T,b,st,deckTex){ b=b||{}; st=st||{}; const g=new T.Group(); const L=.96, W=.25, D=.016;
    // Deck: Holzlagen, Kicktails vorne/hinten, runde Enden
    const geo=new T.BoxGeometry(W,D,L,6,1,32), p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ let x=p.getX(i), y=p.getY(i), z=p.getZ(i); const az=Math.abs(z), ende=L/2-W/2;
      if(az>ende){ const t=(az-ende)/(W/2); x*=Math.sqrt(Math.max(0,1-t*t))*.98+.02; }
      const k0=L*.33; if(az>k0){ const t=(az-k0)/(L/2-k0); y+=t*t*.075; } p.setXYZ(i,x,y,z); }
    geo.computeVertexNormals();
    const grip=new T.MeshStandardMaterial({map:TX.grip(T),roughness:.95}), lagen=new T.MeshStandardMaterial({map:ctex(T,"lagen",64,16,(x,w,h)=>{ const c=["#e8c99a","#7a4a2a","#e8c99a","#2f6fd6","#e8c99a","#7a4a2a","#e8c99a"]; c.forEach((f,i)=>{ x.fillStyle=f; x.fillRect(0,i*h/7,w,h/7+1); }); }),roughness:.6});
    const unten=new T.MeshStandardMaterial({map:deckTex||null,color:deckTex?0xffffff:(st.farbe||b.farbe||"#c8915a"),roughness:.45});
    // Griptape oben mit Farbstreifen + Sticker (gestaltbar)
    const col=st.farbe||b.farbe||"#c8915a"; const gripTop=new T.MeshStandardMaterial({map:ctex(T,"griptop"+col+(st.sticker||""),256,64,(x,w,h)=>{ x.drawImage(TX.grip(T).image,0,0,w,h); x.fillStyle=col; x.globalAlpha=.85; x.fillRect(w*.47,0,w*.06,h); x.globalAlpha=1; if(st.sticker){ x.font="30px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(st.sticker,w*.25,h/2); x.fillText(st.sticker,w*.75,h/2); } }),roughness:.95});
    gripTop.map.center.set(.5,.5); gripTop.map.rotation=Math.PI/2; gripTop.map.repeat.set(1,1);
    const deck=new T.Mesh(geo,[lagen,lagen,gripTop,unten,lagen,lagen]); deck.position.y=.118; deck.castShadow=true; g.add(deck); g.userData.deck=deck;
    // Achsen (Grundplatte, Hängerung, Achse) + Rollen (Lager sichtbar)
    const metall=new T.MeshStandardMaterial({color:0xc4c9d1,metalness:.9,roughness:.28}), dunkel=new T.MeshStandardMaterial({color:0x2a2c31,metalness:.6,roughness:.4});
    const rm=new T.MeshStandardMaterial({color:b.rad||"#f1efe6",roughness:.5,emissive:b.leucht?(b.rad||"#5ee6c4"):"#000000",emissiveIntensity:b.leucht?1.2:0});
    const wheels=[];
    for(const z of [-.29,.29]){ const plate=new T.Mesh(new T.BoxGeometry(.09,.012,.12),dunkel); plate.position.set(0,.103,z); g.add(plate);
      const hanger=new T.Mesh(new T.CylinderGeometry(.018,.03,.2,8),metall); hanger.rotation.z=Math.PI/2; hanger.position.set(0,.07,z); g.add(hanger);
      const king=new T.Mesh(new T.CylinderGeometry(.012,.012,.05,6),metall); king.position.set(0,.088,z+(z>0?-.02:.02)); g.add(king);
      const ax=new T.Mesh(new T.CylinderGeometry(.006,.006,.27,6),metall); ax.rotation.z=Math.PI/2; ax.position.set(0,.05,z); g.add(ax);
      for(const x of [-.115,.115]){ const piv=new T.Group(); piv.position.set(x,.05,z); piv.rotation.z=Math.PI/2; g.add(piv);
        const w=new T.Mesh(new T.CylinderGeometry(.05,.05,.04,18),rm); w.userData.keepE=true; piv.add(w); const la=new T.Mesh(new T.CylinderGeometry(.018,.018,.042,10),dunkel); w.add(la); wheels.push(w); } }
    g.userData.wheels=wheels; g.userData.spin=(dist)=>{ for(const w of wheels) w.rotation.y+=dist/.05; };
    if(b.rakete){ for(const x of [-.1,.1]){ const r=new T.Mesh(new T.CylinderGeometry(.04,.05,.22,10),new T.MeshStandardMaterial({color:0xd9dde3,metalness:.8,roughness:.2})); r.rotation.x=Math.PI/2; r.position.set(x,.2,-.5); g.add(r); const f=new T.Mesh(new T.ConeGeometry(.04,.16,8),new T.MeshBasicMaterial({color:0xff9f1c})); f.rotation.x=-Math.PI/2; f.position.set(x,.2,-.66); g.add(f); g.userData.flame=(g.userData.flame||[]).concat(f); } }
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }

  /* ---------- Skate-Haltung (Knie gebeugt, Arme ausbalancieren, Anschieben, Ollie, Lehnen) ---------- */
  function pose(fig,s){ if(!fig||!fig.J) return; const J=fig.J, P=fig.pv; const L=(o,k,v,r)=>{ if(o) o.rotation[k]+=(v-o.rotation[k])*Math.min(1,(r||12)*s.dt); };
    const luft=s.air, duck=s.duck, push=s.push; const beug=duck?1.15:luft?.85:.45+Math.sin(s.t*2)*.05;
    fig.g.rotation.y=1.25; if(P.head) L(P.head,"y",-1.05,8); // seitliche Haltung, Blick nach vorn
    L(J.hipL,"x",-beug*.75); L(J.kneeL,"x",beug*1.25); L(J.hipL,"z",.22);
    if(push>0&&!luft&&!duck){ const ph=Math.sin((1-push)*Math.PI*2); L(J.hipR,"x",-.2+ph*.7,20); L(J.kneeR,"x",.35+Math.max(0,-ph)*.5,20); L(J.hipR,"z",-.05,20); }
    else { L(J.hipR,"x",-beug*.75); L(J.kneeR,"x",beug*1.25); L(J.hipR,"z",-.22); }
    if(J.footL){ L(J.footL,"x",-beug*.5); } if(J.footR){ L(J.footR,"x",-beug*.5); }
    L(J.shL,"z",1.05+Math.sin(s.t*1.7)*.08,8); L(J.shR,"z",-1.05-Math.sin(s.t*1.5)*.08,8); L(J.shL,"x",-.15,8); L(J.shR,"x",.15,8); if(J.elL){ L(J.elL,"x",-.35,8); L(J.elR,"x",-.35,8); }
    const absenken=duck?.42:beug*.14; fig.g.position.y=s.basisY-absenken; fig.g.rotation.z=s.lean*.6; }

  /* ---------- Ton: Rollgeräusch + Klack ---------- */
  function sound(){ let ctx=null, gain=null, filt=null, src=null;
    const init=()=>{ if(ctx) return; try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); const n=ctx.sampleRate*2, buf=ctx.createBuffer(1,n,ctx.sampleRate), d=buf.getChannelData(0); let l=0; for(let i=0;i<n;i++){ l=(l+.02*(Math.random()*2-1))/1.02; d[i]=l*3.5; }
      src=ctx.createBufferSource(); src.buffer=buf; src.loop=true; filt=ctx.createBiquadFilter(); filt.type="lowpass"; filt.frequency.value=400; gain=ctx.createGain(); gain.gain.value=0; src.connect(filt); filt.connect(gain); gain.connect(ctx.destination); src.start(); }catch(e){ ctx=null; } };
    return { roll(tempo,amBoden){ init(); if(!ctx) return; if(ctx.state==="suspended") ctx.resume().catch(()=>{}); const v=amBoden?Math.min(.07,.012+tempo*.004):0; gain.gain.setTargetAtTime(v,ctx.currentTime,.08); filt.frequency.setTargetAtTime(250+tempo*45,ctx.currentTime,.1); },
      klack(){ init(); if(!ctx) return; const t=ctx.currentTime, o=ctx.createOscillator(), g=ctx.createGain(); o.type="square"; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(60,t+.08); g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.1); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t+.12);
        const n=ctx.createBufferSource(), b=ctx.createBuffer(1,ctx.sampleRate*.05,ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); n.buffer=b; const bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=2200; const g2=ctx.createGain(); g2.gain.value=.18; n.connect(bp); bp.connect(g2); g2.connect(ctx.destination); n.start(t); },
      stop(){ try{ gain&&gain.gain.setTargetAtTime(0,ctx.currentTime,.05); setTimeout(()=>{ try{ src&&src.stop(); ctx&&ctx.close(); }catch(e){} ctx=null; },300); }catch(e){} } }; }

  /* ---------- Skateshop innen ---------- */
  function shop(T,g,R,H){ const {W,D}=R; const q=quality();
    // Backstein-Wände (hinten und links), Beton-Sockel
    const bs=new T.MeshStandardMaterial({map:TX.backstein(T,[W/4,1.3],"#8e4532"),roughness:.9});
    const hw=new T.Mesh(new T.PlaneGeometry(W,R.H||5.2),bs); hw.position.set(0,(R.H||5.2)/2,-D/2+.03); g.add(hw); hw.receiveShadow=true;
    const bsl=new T.MeshStandardMaterial({map:TX.backstein(T,[D/4,1.3],"#8e4532"),roughness:.9}); const lw=new T.Mesh(new T.PlaneGeometry(D,R.H||5.2),bsl); lw.position.set(-W/2+.03,(R.H||5.2)/2,0); lw.rotation.y=Math.PI/2; g.add(lw);
    // Spotlights an einer Schiene
    const schiene=new T.Mesh(new T.BoxGeometry(W*.8,.06,.08),new T.MeshStandardMaterial({color:0x1d1f24,metalness:.7,roughness:.4})); schiene.position.set(0,(R.H||5.2)-.4,-D/2+2.2); g.add(schiene);
    for(let i=0;i<7;i++){ const sx=-W*.36+i*W*.12; const k=new T.Mesh(new T.CylinderGeometry(.08,.14,.28,12),new T.MeshStandardMaterial({color:0x1d1f24,metalness:.6,roughness:.35})); k.position.set(sx,(R.H||5.2)-.6,-D/2+2.2); k.rotation.x=-.6; g.add(k);
      const gl=new T.Mesh(new T.CircleGeometry(.12,12),new T.MeshBasicMaterial({color:0xfff2d0})); gl.position.set(0,-.145,0); gl.rotation.x=Math.PI/2; k.add(gl); }
    if(q!=="niedrig") for(const sx of [-W*.25,W*.15]){ const sp=new T.SpotLight(0xfff0d0,.9,14,.55,.6,1.2); sp.position.set(sx,(R.H||5.2)-.6,-D/2+2.4); sp.target.position.set(sx,1.8,-D/2); g.add(sp,sp.target); }
    // Kleiderständer mit Shirts und Hoodies
    const chrom=new T.MeshStandardMaterial({color:0xd5d9df,metalness:.95,roughness:.2}); const ks=new T.Group(); ks.position.set(-W/2+3.2,0,1.6); g.add(ks);
    for(const z of [-1,1]){ const st=new T.Mesh(new T.CylinderGeometry(.025,.025,1.6,8),chrom); st.position.set(0,.8,z); ks.add(st); const fu=new T.Mesh(new T.BoxGeometry(.6,.03,.06),chrom); fu.position.set(0,.02,z); ks.add(fu); }
    const st2=new T.Mesh(new T.CylinderGeometry(.02,.02,2.1,8),chrom); st2.rotation.x=Math.PI/2; st2.position.set(0,1.58,0); ks.add(st2);
    ["#2f6fd6","#d7263d","#1f2340","#2fb84a","#ff9f1c","#9b5de5","#f2f2ee"].forEach((c,i)=>{ const h=new T.Group(); h.position.set(0,1.55,-.85+i*.28); ks.add(h); const bg=new T.Mesh(new T.TorusGeometry(.12,.008,4,12,Math.PI),chrom); bg.rotation.y=Math.PI/2; h.add(bg);
      const sh=new T.Mesh(new T.BoxGeometry(.5,.62,.04),new T.MeshStandardMaterial({color:c,roughness:.95})); sh.position.y=-.38; sh.rotation.y=Math.PI/2; sh.castShadow=true; h.add(sh); const ar=new T.Mesh(new T.BoxGeometry(.72,.16,.035),sh.material); ar.position.y=-.16; ar.rotation.y=Math.PI/2; h.add(ar); });
    R.solid&&R.solid(-W/2+3.2,1.6,.8,2.3);
    // Poster mit eigenen Motiven
    const POST=[["SKATE DAYS","#ff7a59","#2b2d5c","berg"],["ROLL ON","#2fb84a","#11213a","sonne"],["MYNA KICKFLIP","#ffd23f","#3a1f5c","vogel"]];
    POST.forEach(([txt,c1,c2,motiv],i)=>{ const t=ctex(T,"poster"+i,256,360,(x,w,h)=>{ const g2=x.createLinearGradient(0,0,0,h); g2.addColorStop(0,c1); g2.addColorStop(1,c2); x.fillStyle=g2; x.fillRect(0,0,w,h);
        x.fillStyle="rgba(255,255,255,.9)"; if(motiv==="berg"){ x.beginPath(); x.moveTo(0,260); x.lineTo(90,140); x.lineTo(150,210); x.lineTo(200,160); x.lineTo(256,240); x.lineTo(256,360); x.lineTo(0,360); x.fill(); }
        if(motiv==="sonne"){ x.beginPath(); x.arc(128,170,70,0,7); x.fill(); x.fillStyle=c2; x.fillRect(0,230,w,8); x.fillRect(0,250,w,6); }
        if(motiv==="vogel"){ x.fillStyle="#1f2340"; x.beginPath(); x.arc(128,170,60,0,7); x.fill(); x.fillStyle="#ffb703"; x.beginPath(); x.arc(112,160,16,0,7); x.fill(); x.fillStyle="#fb8500"; x.beginPath(); x.moveTo(178,165); x.lineTo(220,175); x.lineTo(178,185); x.fill(); x.fillStyle="#c8915a"; x.fillRect(70,240,116,14); }
        x.fillStyle="#fff"; x.font="900 30px system-ui"; x.textAlign="center"; x.fillText(txt,w/2,330); x.strokeStyle="#fff"; x.lineWidth=6; x.strokeRect(6,6,w-12,h-12); });
      const pm=new T.Mesh(new T.PlaneGeometry(1.1,1.55),new T.MeshStandardMaterial({map:t,roughness:.6})); pm.position.set(-W/2+.06,2.7,-4.6+i*1.7); pm.rotation.y=Math.PI/2; g.add(pm); });
    // Kasse mit Bildschirm und Kartenterminal (Position der bestehenden Theke)
    const scr=ctex(T,"kassenscreen",256,160,(x,w,h)=>{ x.fillStyle="#0f1a2c"; x.fillRect(0,0,w,h); x.fillStyle="#5ee6c4"; x.font="700 22px system-ui"; x.fillText("🛹 Skateshop",16,34); x.fillStyle="#fff"; x.font="18px system-ui"; ["Board ........ 🪙","Rollen ....... 🪙","Helm ......... 🪙"].forEach((s,i)=>x.fillText(s,16,72+i*26)); x.fillStyle="#ffd23f"; x.fillRect(16,140,w-32,4); });
    const mon=new T.Group(); mon.position.set(H.kasseX-1.2,1.18,H.kasseZ-.15); g.add(mon); const fuss=new T.Mesh(new T.BoxGeometry(.06,.25,.06),new T.MeshStandardMaterial({color:0x222})); fuss.position.y=.12; mon.add(fuss);
    const bd=new T.Mesh(new T.BoxGeometry(.62,.4,.04),new T.MeshStandardMaterial({color:0x15161a,roughness:.3})); bd.position.y=.42; mon.add(bd); const sc=new T.Mesh(new T.PlaneGeometry(.56,.34),new T.MeshBasicMaterial({map:scr})); sc.position.set(0,.42,.025); mon.add(sc); mon.rotation.y=Math.PI;
    const term=new T.Mesh(new T.BoxGeometry(.14,.05,.22),new T.MeshStandardMaterial({color:0x2a2c31,roughness:.4})); term.position.set(H.kasseX+.6,1.2,H.kasseZ-.2); term.rotation.x=-.3; g.add(term);
    // Mini-Rampe aus Holz mit Coping (ersetzt die blaue Test-Rampe)
    const mr=new T.Group(); mr.position.set(H.rampeX,0,H.rampeZ); g.add(mr); const q1=quarter(T,2.2); q1.position.set(-.7,0,0); q1.scale.set(.7,.7,1); mr.add(q1); const q2=quarter(T,2.2); q2.position.set(.7,0,0); q2.rotation.y=Math.PI; q2.scale.set(.7,.7,1); mr.add(q2);
    const flat=new T.Mesh(new T.BoxGeometry(1.4,.08,2.2),new T.MeshStandardMaterial({map:TX.holz(T),roughness:.55})); flat.position.y=.04; flat.receiveShadow=true; mr.add(flat);
    return { halterung(par,x,y,z){ for(const dx of [-.38,.38]){ const hk=new T.Mesh(new T.CylinderGeometry(.02,.02,.16,8),chrom); hk.rotation.x=Math.PI/2; hk.position.set(x+dx*0, y+dx, z+.05); par.add(hk); const kp=new T.Mesh(new T.SphereGeometry(.03,8,6),chrom); kp.position.set(x,y+dx,z+.13); par.add(kp); } } }; }

  window.SkateReal={quality,setQuality,street,himmel,board,pose,sound,shop,TX,fassade,_cache:cache};
})();
