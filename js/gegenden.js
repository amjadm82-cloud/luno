/* MynaLingua – Block-Welt: neue Gegenden zum Entdecken (Bauauftrag Ryan 04.12.2026)
   Glitzer-See, Pilz-Wald (Sprung-Pilze), Aussichts-Berg (Terrassen, oben ein Stern), Bauernhof (Tiere), Leuchtturm-Strand.
   Alles selbst gebaut aus einfachen Formen, sanft, keine echten Marken. Weit entfernte Gegenden werden ausgeblendet (flüssig auf iPhone/iPad).
   Gegenden.LIST wird vor dem Bau der Welt gelesen (Bauplätze ohne Bäume, Myna-Pfeil, Wegweiser). Gegenden.init(api) baut die Gegenden. */
(function(){
  const LIST=[
    {id:"see",      x:-120,z:95,  r:22, door:[-120,70],  de:"Glitzer-See",       en:"Sparkle Lake",       e:"🏞️"},
    {id:"pilzwald", x:160, z:-130,r:24, door:[140,-108], de:"Pilz-Wald",         en:"Mushroom Forest",    e:"🍄"},
    {id:"berg",     x:-20, z:-230,r:26, door:[-20,-200], de:"Aussichts-Berg",    en:"Lookout Mountain",   e:"⛰️"},
    {id:"hof",      x:230, z:120, r:20, door:[230,96],   de:"Bauernhof",         en:"Farm",               e:"🐄"},
    {id:"strand",   x:-240,z:-120,r:28, door:[-210,-120],de:"Leuchtturm-Strand", en:"Lighthouse Beach",   e:"🏖️"}
  ];
  let A=null, T=null; const groups=[];
  const lam=(c,o)=>new (T.MeshLambertMaterial)(Object.assign({color:c},o||{}));
  function mesh(g,geo,mat,x,y,z,o){ const m=new T.Mesh(geo,mat); m.position.set(x,y,z); if(o&&o.ry) m.rotation.y=o.ry; if(o&&o.rx) m.rotation.x=o.rx; m.castShadow=!(o&&o.noShadow); m.receiveShadow=true; g.add(m); return m; }
  const B=(w,h,d)=>new T.BoxGeometry(w,h,d);
  /* feste Zellen (man kann darauf stehen): x0..x1, z0..z1, Höhe y0..y1 in Blöcken */
  /* 1.0.5: Die festen Zellen gehören an den Ort der Gegend (ORT) – vorher landeten sie alle am Welt-Ursprung: rund um das eigene Haus stand ein
     unsichtbarer Berg (Laufen blockiert, Haus nicht baubar, Kamera sprang), und auf dem echten Berg konnte man nicht stehen. */
  let ORT={x:0,z:0};
  function solid(x0,x1,z0,z1,y0,y1){ for(let x=Math.floor(x0);x<=Math.ceil(x1);x++) for(let z=Math.floor(z0);z<=Math.ceil(z1);z++) for(let y=y0;y<y1;y++) A.addSolid(x+ORT.x,y,z+ORT.z); }
  function canvasTex(w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.anisotropy=4; return t; }
  function sign(text,bg){ return canvasTex(512,128,(x,W,H)=>{ x.fillStyle=bg||"#7a4a22"; x.fillRect(0,0,W,H); x.strokeStyle="#4a2a10"; x.lineWidth=10; x.strokeRect(5,5,W-10,H-10); x.fillStyle="#fff8e1"; x.textAlign="center"; x.textBaseline="middle"; x.font="900 54px Nunito, Arial, sans-serif"; x.fillText(text,W/2,H*.55); }); }
  const L=(de,en)=>A.lang()==="en"?en:de;

  function buildSee(g){ const water=lam(0x4fc3f7,{emissive:0x0a3a5a}), sand=lam(0xf3dfa2);
    mesh(g,new T.RingGeometry(16,19.5,48),sand,0,.035,0,{rx:-Math.PI/2,noShadow:true}); const w=mesh(g,new T.CircleGeometry(16,48),water,0,.045,0,{rx:-Math.PI/2,noShadow:true});
    const wood=lam(0xa0703c); mesh(g,B(2,.3,10),wood,0,.35,-12,{}); for(let i=0;i<4;i++) mesh(g,B(.3,.8,.3),wood,(i%2?.8:-.8),.2,-16+i*2.4,{});
    const boat=new T.Group(); mesh(boat,B(1.6,.6,3.4),lam(0xff7a5c),0,.35,0); mesh(boat,B(.12,2.6,.12),wood,0,1.9,0); mesh(boat,new T.ConeGeometry(1.1,2.2,3),lam(0xffffff),.5,2,0,{ry:Math.PI/2}); boat.position.set(5,0,2); g.add(boat);
    const ducks=[]; for(let i=0;i<5;i++){ const d=new T.Group(); mesh(d,new T.SphereGeometry(.35,10,8),lam(0xffd23f),0,.3,0); mesh(d,new T.SphereGeometry(.2,10,8),lam(0xffd23f),0,.6,.25); mesh(d,B(.12,.06,.2),lam(0xff8a1f),0,.58,.48); d.userData.a=i*1.25; g.add(d); ducks.push(d); }
    for(let i=0;i<10;i++){ const a=i*.63, r=8+((i*37)%6); mesh(g,new T.CircleGeometry(.6,10),lam(0x4caf50),Math.cos(a)*r,.06,Math.sin(a)*r,{rx:-Math.PI/2,noShadow:true}); }
    return t=>{ boat.position.y=Math.sin(t*1.3)*.08; boat.rotation.z=Math.sin(t)*.05; for(const d of ducks){ const a=d.userData.a+t*.18; d.position.set(Math.cos(a)*9,Math.sin(t*2+a)*.05,Math.sin(a)*9); d.rotation.y=-a; } w.material.emissiveIntensity=.8+Math.sin(t*2)*.2; }; }

  function buildPilze(g,R){ const stemM=lam(0xfff4e0), caps=[0xff4d4d,0xff8ad8,0x7c5cff,0xffb02e], dot=lam(0xffffff), pads=[];
    for(let i=0;i<20;i++){ const a=i*2.4, r=4+(i*53%18), x=Math.round(Math.cos(a)*r), z=Math.round(Math.sin(a)*r), h=2+(i%4), cr=1.6+(i%3)*.6;
      mesh(g,new T.CylinderGeometry(.5,.7,h,12),stemM,x,h/2,z); const cap=mesh(g,new T.SphereGeometry(cr,16,10,0,Math.PI*2,0,Math.PI/2),lam(caps[i%4],{emissive:caps[i%4],emissiveIntensity:.15}),x,h,z);
      for(let k=0;k<5;k++){ const b=k*1.3; mesh(g,new T.SphereGeometry(.18,8,6),dot,x+Math.cos(b)*cr*.6,h+cr*.75,z+Math.sin(b)*cr*.6,{noShadow:true}); }
      solid(x,x,z,z,0,h); const top=Math.ceil(h+cr*.5); for(let dx=-Math.floor(cr*.7);dx<=Math.floor(cr*.7);dx++) for(let dz=-Math.floor(cr*.7);dz<=Math.floor(cr*.7);dz++) A.addSolid(x+dx+ORT.x,top-1,z+dz+ORT.z);
      pads.push({x:R.x+x,z:R.z+z,top,cr,cap}); }
    for(let i=0;i<24;i++){ const a=i*1.7, r=3+(i*29%20); mesh(g,new T.SphereGeometry(.35,8,6,0,Math.PI*2,0,Math.PI/2),lam(0x9cf6ff,{emissive:0x6ef0ff,emissiveIntensity:.7}),Math.cos(a)*r,.1,Math.sin(a)*r,{noShadow:true}); }
    let cool=0;
    return (t,dt)=>{ cool-=dt; const pp=A.player.position, S=A.S; if(cool>0||S.room||S.drive||!S.onGround) return;
      for(const p of pads){ if(Math.abs(pp.y-p.top)<.2&&Math.hypot(pp.x-p.x,pp.z-p.z)<p.cr*.8){ A.bounce(Math.sqrt(2*30*9)); cool=.5; p.cap.scale.y=.7; setTimeout(()=>{ p.cap.scale.y=1; },160); A.sfx("tick"); break; } } }; }

  function buildBerg(g){ const rock=lam(0x9aa3ad), grass=lam(0x5fbf5a), lv=8, step=2;
    for(let i=0;i<lv;i++){ const s=44-i*5; mesh(g,B(s,step,s),rock,0,i*step+step/2,0); mesh(g,B(s+.02,.15,s+.02),grass,0,(i+1)*step+.05,0,{noShadow:true}); solid(-s/2+.5,s/2-.5,-s/2+.5,s/2-.5,i*step,(i+1)*step); }
    /* Treppe auf der Vorderseite (Stufen 1 Block hoch) */ const stair=lam(0xd9c6a5); for(let k=0;k<lv*step;k++){ const z=22-k*1.25; mesh(g,B(3,1,1.3),stair,0,k+.5,z); solid(-1.5,1.5,z-.6,z+.6,0,k+1); }
    const topY=lv*step; mesh(g,new T.CylinderGeometry(.12,.12,6,8),lam(0xdddddd),3,topY+3,0); const flag=mesh(g,B(2.4,1.4,.08),lam(0xff5d73),4.25,topY+5.2,0);
    const star=new T.Mesh(new T.OctahedronGeometry(1.4,0),lam(0xffd36e,{emissive:0xffb703,emissiveIntensity:.6})); star.position.set(0,topY+3,0); g.add(star);
    return t=>{ star.rotation.y=t*1.5; star.position.y=topY+3+Math.sin(t*2)*.3; flag.rotation.y=Math.sin(t*3)*.15; }; }

  function buildHof(g){ const red=lam(0xc0392b), white=lam(0xffffff), wood=lam(0xa0703c), hay=lam(0xf2c94c);
    mesh(g,B(10,6,8),red,-6,3,-6); const roof=mesh(g,new T.CylinderGeometry(5.6,5.6,10.2,3,1),lam(0x7b2a1f),-6,7.3,-6,{}); roof.rotation.z=Math.PI/2; roof.rotation.y=Math.PI/2; roof.scale.set(1,1,.6);
    mesh(g,B(3,4,.1),white,-6,2,-1.95); solid(-11,-1,-10,-2,0,6);
    mesh(g,new T.CylinderGeometry(1.8,1.8,9,16),lam(0xcfd8dc),4,4.5,-8); mesh(g,new T.SphereGeometry(1.8,16,8,0,Math.PI*2,0,Math.PI/2),lam(0x90a4ae),4,9,-8); solid(2,6,-10,-6,0,9);
    for(let i=0;i<3;i++){ mesh(g,new T.CylinderGeometry(.8,.8,1.4,14),hay,-1+i*1.8,.8,-12,{rx:Math.PI/2}); }
    const fr=15; for(let i=0;i<48;i++){ const a=i/48*Math.PI*2; if(i>=11&&i<=13) continue; mesh(g,B(.15,1.1,.15),wood,Math.cos(a)*fr,.55,Math.sin(a)*fr); mesh(g,B(2.1,.12,.1),wood,Math.cos(a)*fr,.8,Math.sin(a)*fr,{ry:-a+Math.PI/2}); }
    const animals=[];
    const cow=()=>{ const a=new T.Group(); mesh(a,B(1.6,.9,.9),white,0,1,0); mesh(a,B(.5,.4,.5),lam(0x222222),.3,1.2,.3,{noShadow:true}); mesh(a,B(.6,.6,.6),white,1,1.3,0); mesh(a,B(.3,.2,.6),lam(0xffb3c1),1.32,1.15,0,{noShadow:true}); for(const [x,z] of [[-.6,-.3],[-.6,.3],[.6,-.3],[.6,.3]]) mesh(a,B(.2,.6,.2),white,x,.3,z); return a; };
    const sheep=()=>{ const a=new T.Group(); mesh(a,new T.SphereGeometry(.7,12,10),white,0,.9,0); mesh(a,B(.4,.4,.45),lam(0x333333),.7,1,0); for(const [x,z] of [[-.3,-.25],[-.3,.25],[.3,-.25],[.3,.25]]) mesh(a,B(.15,.5,.15),lam(0x333333),x,.25,z); return a; };
    const hen=()=>{ const a=new T.Group(); mesh(a,new T.SphereGeometry(.3,10,8),white,0,.4,0); mesh(a,B(.12,.15,.08),lam(0xe53935),.22,.72,0,{noShadow:true}); mesh(a,B(.12,.06,.1),lam(0xff9800),.33,.55,0,{noShadow:true}); return a; };
    for(let i=0;i<11;i++){ const a=i<3?cow():i<7?sheep():hen(); a.userData={a:i*.57,r:4+(i%4)*2.2,s:(i<3?.08:i<7?.12:.3)*(i%2?1:-1),hop:i>=7}; g.add(a); animals.push(a); }
    return t=>{ for(const a of animals){ const u=a.userData, ang=u.a+t*u.s; a.position.set(Math.cos(ang)*u.r+4,u.hop?Math.abs(Math.sin(t*6+u.a))*.15:0,Math.sin(ang)*u.r+4); a.rotation.y=-ang+(u.s>0?-Math.PI/2:Math.PI/2); } }; }

  function buildStrand(g){ const sand=lam(0xf3dfa2), sea=lam(0x29b6f6,{emissive:0x0a3a5a}), red=lam(0xe53935), white=lam(0xffffff);
    mesh(g,new T.CircleGeometry(28,48),sand,0,.035,0,{rx:-Math.PI/2,noShadow:true}); const w=mesh(g,new T.CircleGeometry(26,48,Math.PI/2,Math.PI),sea,-14,.045,0,{rx:-Math.PI/2,noShadow:true});
    for(let i=0;i<7;i++){ mesh(g,new T.CylinderGeometry(1.6-i*.12,1.7-i*.12,2,16),i%2?white:red,8,1+i*2,-8); } solid(6,10,-10,-6,0,14);
    mesh(g,new T.CylinderGeometry(1.2,1.2,1.2,12),lam(0xfff59d,{emissive:0xfff59d}),8,14.6,-8); mesh(g,new T.ConeGeometry(1.5,1.2,12),red,8,15.8,-8);
    const beam=new T.Mesh(new T.ConeGeometry(2.5,16,16,1,true),new T.MeshBasicMaterial({color:0xfff59d,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide})); beam.rotation.z=Math.PI/2; const bg=new T.Group(); bg.position.set(8,14.6,-8); beam.position.x=8; bg.add(beam); g.add(bg);
    const trunk=lam(0x8d6e63), leaf=lam(0x43a047); for(let i=0;i<6;i++){ const x=4+(i%3)*6, z=6+Math.floor(i/3)*7; for(let k=0;k<6;k++) mesh(g,B(.5,1,.5),trunk,x+k*.12,k+.5,z); for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; const l=mesh(g,B(3,.15,.8),leaf,x+.7+Math.cos(a)*1.3,6.2,z+Math.sin(a)*1.3,{ry:-a}); l.rotation.z=-.25; } solid(x,x+1,z,z,0,6); }
    for(let i=0;i<3;i++){ const x=-2+i*4, z=12; mesh(g,new T.CylinderGeometry(.06,.06,2.6,6),white,x,1.3,z); mesh(g,new T.ConeGeometry(1.6,.8,10),i%2?red:lam(0x42a5f5),x,2.7,z); }
    const castle=lam(0xe0c27a); mesh(g,B(2,1,2),castle,2,.5,-2); for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) mesh(g,new T.CylinderGeometry(.35,.35,1.6,8),castle,2+dx,.8,-2+dz);
    return t=>{ bg.rotation.y=t*.9; w.material.emissiveIntensity=.8+Math.sin(t*1.5)*.2; }; }

  const BUILD={see:buildSee,pilzwald:buildPilze,berg:buildBerg,hof:buildHof,strand:buildStrand};

  /* Wegweiser beim Haus: zeigt in die Richtung jeder Gegend */
  function wegweiser(){ const g=new T.Group(); g.position.set(7,0,4); A.scene.add(g); mesh(g,new T.CylinderGeometry(.15,.15,5.6,8),lam(0x8d5a2b),0,2.8,0);
    LIST.forEach((R,i)=>{ const a=Math.atan2(R.x-7,R.z-4); const p=new T.Group(); p.position.y=1.6+i*.8; p.rotation.y=a; g.add(p);
      const m=new T.Mesh(new T.BoxGeometry(.08,.6,2.6),[lam(0x7a4a22),lam(0x7a4a22),lam(0x7a4a22),lam(0x7a4a22),new T.MeshBasicMaterial({map:sign(R.e+" "+L(R.de,R.en))}),new T.MeshBasicMaterial({map:sign(R.e+" "+L(R.de,R.en))})]); m.position.z=1.3; m.rotation.y=Math.PI/2; p.add(m); });
    }

  let t=0; const ticks=[];
  function init(api){ A=api; T=api.T; let found={}; try{ found=A.store.get("rg.entdeckt",{})||{}; }catch(e){}
    for(const R of LIST){ const g=new T.Group(); g.position.set(R.x,0,R.z); A.scene.add(g); let tk=null; ORT={x:Math.round(R.x),z:Math.round(R.z)}; try{ tk=BUILD[R.id](g,R); }catch(e){ console.error("Gegend",R.id,e); } ORT={x:0,z:0};
      /* Namensschild am Eingang */ const s=new T.Mesh(new T.PlaneGeometry(6,1.5),new T.MeshBasicMaterial({map:sign(R.e+" "+L(R.de,R.en),"#1f2340"),side:T.DoubleSide})); s.position.set(R.door[0]-R.x,4.2,R.door[1]-R.z); g.add(s);
      const p=new T.Mesh(new T.CylinderGeometry(.12,.12,4.2,8),lam(0xdddddd)); p.position.set(R.door[0]-R.x,2.1,R.door[1]-R.z); g.add(p);
      groups.push({R,g,tk,sign:s}); }
    try{ wegweiser(); }catch(e){ console.error(e); }
    A.S.wfx.push(dt=>{ t+=dt; const pp=A.player.position;
      for(const o of groups){ const d=Math.hypot(pp.x-o.R.x,pp.z-o.R.z), vis=d<190; if(o.g.visible!==vis) o.g.visible=vis; if(!vis) continue; o.sign.lookAt(pp.x,o.sign.getWorldPosition(new T.Vector3()).y,pp.z);
        if(o.tk) try{ o.tk(t,dt); }catch(e){}
        if(d<o.R.r&&!found[o.R.id]&&!A.S.room){ found[o.R.id]=1; try{ A.store.set("rg.entdeckt",found); }catch(e){} A.earnTaler(10,"Entdeckt"); A.banner(`🌟 ${L("Neue Gegend entdeckt","New place found")}: ${o.R.e} ${L(o.R.de,o.R.en)}! +10 🪙`,3); A.say(L(`Juhu! Du hast ${o.R.de} entdeckt!`,`Hooray! You found the ${o.R.en}!`)); } } }); }
  window.Gegenden={LIST,init,found:()=>{ try{ return A.store.get("rg.entdeckt",{}); }catch(e){ return {}; } }};
})();
