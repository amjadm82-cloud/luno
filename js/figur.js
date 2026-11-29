/* MynaLingua – Figuren (eigene Designs, keine bekannten Figuren/Marken)
   Hochwertige 3D-Kinderfigur mit Gelenken (Hüfte, Knie, Schulter, Ellbogen), Gesicht mit Augen/Lidschlag, Haaren, Kleidung.
   6 Grundfiguren, anpassbar (Haut, Frisur, Haarfarbe, Kleiderfarbe, Schuhe, Mütze, Nummer, Name), Extras mit Mond-Talern.
   API: Figur.build(THREE,cfg) → {g, pv, anchor, cfg}   (pv.legL/legR/armL/armR/head wie bisher, dazu Knie/Ellbogen)
        Figur.tick(fig,dt,{move,talk,air})            Sekundärbewegung: Knie, Ellbogen, Wippen, Atmen, Blinzeln, Mund
        Figur.load()/save(cfg)                          pro Kinderprofil (localStorage luno.<pid>.figur)
        Figur.snapshot(cfg,w,h) → dataURL               Bild für Startbildschirm
        Figur.FIGS, Figur.EXTRAS, Figur.SKINS, Figur.HAIRS, Figur.HAIRC */
(function(){
  const SKINS=[0xf1c9a8,0xeab58e,0xc98d62,0x9a6440,0x6b4229];
  const HAIRC=[0x2b1a12,0x5a3520,0x9a5a2a,0xd9a24a,0xb8452a,0x1d1d2b];
  const HAIRS=[["kurz","Kurz"],["stachelig","Stachelig"],["locken","Locken"],["zopf","Pferdeschwanz"],["zoepfe","Zwei Zöpfe"],["bob","Bob"]];
  const EYES=[0x4a2a16,0x2d5d8a,0x3b6b3b,0x2a1a10];
  /* Grundfiguren: Kleidung, Farben, Zubehör */
  const FIGS={
    fussball:{n:"Fussballer",e:"⚽",g:"b",skin:1,hair:"kurz",hc:1,shirt:0xd7263d,pants:0x1e2a6e,shoes:0x1b1b2e,acc:0xffffff,cap:true,sleeve:"kurz",legs:"kurz",socks:"lang",kind:"trikot"},
    astronaut:{n:"Astronautin",e:"🚀",g:"m",skin:3,hair:"zoepfe",hc:0,shirt:0xf2f4fa,pants:0xf2f4fa,shoes:0x9aa3b8,acc:0xff8a1c,cap:false,sleeve:"lang",legs:"lang",kind:"anzug",gloves:0xe2e6f0},
    rennfahrer:{n:"Rennfahrer",e:"🏎️",g:"b",skin:4,hair:"locken",hc:5,shirt:0x1f7ae0,pants:0x1f7ae0,shoes:0x1b1b2e,acc:0xffd23f,cap:true,sleeve:"lang",legs:"lang",kind:"overall",gloves:0x22252e},
    forscher:{n:"Forscherin",e:"🧭",g:"m",skin:0,hair:"zopf",hc:4,shirt:0xc9b07a,pants:0x6e5a3a,shoes:0x6b3f22,acc:0x2e7d4f,cap:false,sleeve:"kurz",legs:"kurz",socks:"kurz",kind:"forscher",hat:"safari"},
    ninja:{n:"Ninja-Sportlerin",e:"🥋",g:"m",skin:2,hair:"bob",hc:0,shirt:0x2b2d42,pants:0x2b2d42,shoes:0xf2f2f2,acc:0xe63946,cap:false,sleeve:"lang",legs:"lang",kind:"ninja",band:true},
    ritter:{n:"Mond-Ritter",e:"🌙",g:"b",skin:2,hair:"stachelig",hc:3,shirt:0x3a49b8,pants:0x5b6170,shoes:0x3b2a20,acc:0xffd36e,cap:false,sleeve:"lang",legs:"lang",kind:"ritter",pads:true,cape:true}};
  const EXTRAS={schuhe:{n:"Leuchtschuhe",e:"👟",preis:120},umhang:{n:"Umhang",e:"🦸",preis:180},helm:{n:"Helm",e:"⛑️",preis:220},brille:{n:"Sternenbrille",e:"🕶️",preis:150},krone:{n:"Mond-Krone",e:"👑",preis:300}};
  const DEF={fig:"fussball",nr:10,name:"",owned:{},on:{}};
  function full(c){ c=Object.assign({},DEF,c||{}); const F=FIGS[c.fig]||FIGS.fussball; const o={};
    for(const k of ["g","skin","hair","hc","shirt","pants","shoes","cap"]) o[k]=c[k]!=null?c[k]:F[k]; o.eye=c.eye!=null?c.eye:(F.skin>=3?3:0);
    return Object.assign({},F,c,o,{F}); }
  const hexs=n=>"#"+(n>>>0).toString(16).padStart(6,"0");

  function build(T,cfgIn){ const c=full(cfgIn), F=c.F, g=new T.Group(), root=new T.Group(); g.add(root); const pv={}, J={root};
    const M=(col,o)=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.62,metalness:0},o||{}));
    const skin=M(SKINS[c.skin]||SKINS[1],{roughness:.55}); skin.emissive=new T.Color(0x3a1408); skin.emissiveIntensity=.08;
    const hairM=M(HAIRC[c.hc]||HAIRC[1],{roughness:.45}); const shirtM=M(c.shirt,{roughness:.7}), pantsM=M(c.pants,{roughness:.72}), shoeM=M(c.shoes,{roughness:.45});
    const accM=M(c.acc,{roughness:.5}), whiteM=M(0xffffff,{roughness:.35}), darkM=M(0x20182a,{roughness:.5});
    const glow=c.on&&c.on.schuhe; if(glow){ shoeM.emissive=new T.Color(0x39f2ff); shoeM.emissiveIntensity=.55; }
    const add=(m,par,x,y,z)=>{ m.position.set(x||0,y||0,z||0); m.castShadow=true; (par||root).add(m); return m; };
    const pivot=(par,x,y,z)=>{ const p=new T.Group(); p.position.set(x,y,z||0); par.add(p); return p; };
    const lathe=(pts,seg,mat)=>new T.Mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(Math.max(.0001,r),y)),seg||28),mat);
    /* abgerundeter Körperteil (Kapsel) vom Gelenk nach unten: Radius oben r0, unten r1, Länge L */
    const limb=(r0,r1,L,mat,par,y0,steps)=>{ const n=steps||6;
      const pts2=[]; for(let i=0;i<=n;i++){ const a=-Math.PI/2+Math.PI/2*i/n; pts2.push([Math.cos(a)*r1,-L+Math.sin(a)*r1]); }
      for(let i=1;i<=n;i++){ const a=Math.PI/2*i/n; pts2.push([Math.cos(a)*r0,Math.sin(a)*r0]); }
      const m=lathe(pts2,22,mat); m.position.y=y0||0; m.castShadow=true; par.add(m); return m; };
    const tube=(pts,mat,par,y0)=>{ const m=lathe(pts,26,mat); m.position.y=y0||0; m.castShadow=true; par.add(m); return m; };

    /* ---------- Beine ---------- */
    const longLegs=c.legs==="lang";
    for(const [k,s] of [["L",-1],["R",1]]){ const hip=pivot(root,s*.105,.8); J["hip"+k]=hip;
      limb(.1,.08,.36,longLegs?pantsM:skin,hip); if(!longLegs) tube([[.116,-.18],[.12,-.11],[.116,0],[.06,.05]],pantsM,hip); /* Hosenbein */
      else tube([[.104,-.36],[.108,-.2],[.112,-.05],[.06,.05]],pantsM,hip);
      const knee=pivot(hip,0,-.36,0); J["knee"+k]=knee;
      limb(.08,.064,.31,longLegs?pantsM:skin,knee);
      if(!longLegs){ const sockH=c.socks==="lang"?.24:.1; const sockM=c.kind==="trikot"?M(c.acc===0xffffff?0xf3f3f6:c.acc,{roughness:.8}):whiteM;
        tube([[.066,-.35],[.07,-.35+sockH*.5],[.074,-.35+sockH],[.068,-.35+sockH+.01]],sockM,knee);
        if(c.kind==="trikot"){ const st=tube([[.075,-.35+sockH-.05],[.075,-.35+sockH-.02]],M(c.shirt),knee); } }
      else if(c.kind==="anzug") tube([[.084,-.36],[.086,-.22],[.08,-.14]],accM,knee); /* Knieschutz-Band */
      /* Schuh: Sohle + gerundete Kappe */
      const foot=pivot(knee,0,-.355,0); J["foot"+k]=foot;
      const sh=new T.Mesh(new T.SphereGeometry(.08,22,14),shoeM); sh.scale.set(1,.72,1.7); add(sh,foot,0,-.02,.055);
      const sole=new T.Mesh(new T.CylinderGeometry(.078,.078,.035,22),glow?M(0x7ff6ff,{emissive:new T.Color(0x39f2ff),emissiveIntensity:.9}):M(c.kind==="trikot"?0xf2f2f2:0x2a2a30)); sole.scale.set(1,1,1.78); add(sole,foot,0,-.06,.055);
      if(c.kind==="trikot"||c.kind==="ninja"){ const sw=new T.Mesh(new T.TorusGeometry(.05,.008,6,16,Math.PI),M(c.acc===0xffffff?0xffd23f:c.acc)); sw.rotation.y=s*Math.PI/2; sw.position.set(s*.072,-.01,.06); sw.scale.set(1,.6,1.4); foot.add(sw); } }
    pv.legL=J.hipL; pv.legR=J.hipR;

    /* ---------- Rumpf ---------- */
    const body=pivot(root,0,0,0); J.body=body;
    const shorts=tube([[.0,.72],[.17,.73],[.205,.78],[.215,.86],[.2,.93],[.186,.97]],pantsM,body); shorts.scale.z=.78;
    /* Shirt-Textur: Front bei u=0, Rücken bei u=0.5 */
    const cv=document.createElement("canvas"); cv.width=512; cv.height=256; const x=cv.getContext("2d");
    x.fillStyle=hexs(c.shirt); x.fillRect(0,0,512,256);
    const acc=hexs(c.acc);
    if(c.kind==="trikot"){ x.fillStyle=acc; x.fillRect(118,60,20,196); x.fillRect(374,60,20,196); x.fillRect(0,232,512,24);
      x.fillStyle=acc; x.beginPath(); x.moveTo(-30,0); x.lineTo(0,40); x.lineTo(30,0); x.fill(); x.beginPath(); x.moveTo(482,0); x.lineTo(512,40); x.lineTo(542,0); x.fill();
      x.fillStyle=acc; x.beginPath(); x.arc(56,92,15,0,7); x.fill(); x.fillStyle=hexs(c.shirt); x.font="900 20px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("★",56,93); }
    if(c.kind==="anzug"){ x.fillStyle="#dfe3ee"; x.fillRect(0,0,512,40); x.fillStyle=acc; x.fillRect(0,150,512,14); x.fillStyle="#2f6fd6"; x.fillRect(-40,70,80,60); x.fillRect(472,70,80,60); x.fillStyle="#ff4d6d"; x.fillRect(-30,80,16,16); x.fillStyle="#5ee6c4"; x.fillRect(-6,80,16,16); x.fillStyle="#ffd23f"; x.fillRect(18,80,16,16); }
    if(c.kind==="overall"){ x.fillStyle=acc; x.fillRect(-12,0,24,256); x.fillRect(500,0,24,256); x.fillStyle="#fff"; x.fillRect(110,0,10,256); x.fillRect(392,0,10,256); x.fillStyle="#fff"; x.beginPath(); x.arc(64,110,22,0,7); x.fill(); x.fillStyle="#111"; x.font="900 26px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(String(c.nr||7),64,111); }
    if(c.kind==="forscher"){ x.fillStyle="rgba(0,0,0,.12)"; x.fillRect(-46,96,40,40); x.fillRect(6,96,40,40); x.fillRect(466,96,40,40); x.fillStyle="#6e5a3a"; x.fillRect(0,210,512,46); x.fillStyle="#d8c08a"; x.fillRect(-4,0,8,210); x.fillRect(508,0,8,210); }
    if(c.kind==="ninja"){ x.fillStyle=acc; x.fillRect(0,40,512,34); x.fillStyle="#3a3d58"; x.beginPath(); x.moveTo(-80,256); x.lineTo(0,120); x.lineTo(80,256); x.fill(); x.beginPath(); x.moveTo(432,256); x.lineTo(512,120); x.lineTo(592,256); x.fill(); }
    if(c.kind==="ritter"){ x.fillStyle=acc; x.fillRect(0,40,512,10); x.fillRect(0,236,512,20); x.fillStyle=acc; x.beginPath(); x.arc(0,140,44,0,7); x.fill(); x.beginPath(); x.arc(512,140,44,0,7); x.fill(); x.fillStyle=hexs(c.shirt); x.beginPath(); x.arc(16,128,40,0,7); x.fill(); x.beginPath(); x.arc(528,128,40,0,7); x.fill(); }
    /* Rücken: Name + Nummer (bei Trikot und Overall) */
    if(c.kind==="trikot"){ x.fillStyle=acc; x.font="900 92px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(String(c.nr==null?10:c.nr),256,140);
      if(c.name){ x.font="900 30px sans-serif"; x.fillText(String(c.name).toUpperCase().slice(0,10),256,72); } }
    const shirtTex=new T.CanvasTexture(cv); shirtTex.anisotropy=4;
    const shirtTexM=M(0xffffff,{map:shirtTex,roughness:.72});
    const torso=tube([[.178,.86],[.19,.92],[.186,1.02],[.192,1.12],[.206,1.22],[.212,1.31],[.2,1.39],[.14,1.45],[.07,1.48]],shirtTexM,body); torso.scale.z=.76;
    if(c.kind==="trikot"||c.kind==="forscher"){ const col=new T.Mesh(new T.TorusGeometry(.068,.016,8,24),accM); col.rotation.x=Math.PI/2; col.scale.y=.82; add(col,body,0,1.475,0); }
    if(c.kind==="ninja"){ const belt=tube([[.188,.95],[.19,1.0]],accM,body); belt.scale.z=.76; const kn=new T.Mesh(new T.SphereGeometry(.035,12,8),accM); add(kn,body,.08,.975,.135); }
    if(c.kind==="forscher"){ const bn=pivot(body,0,1.18,.15); for(const s of [-1,1]){ const t=new T.Mesh(new T.CylinderGeometry(.03,.034,.08,14),darkM); t.rotation.x=Math.PI/2; add(t,bn,s*.035,0,0); } }
    if(c.kind==="anzug"){ const bp=new T.Mesh(new T.BoxGeometry(.28,.34,.12),M(0xdfe3ee)); add(bp,body,0,1.18,-.17); const bp2=new T.Mesh(new T.CylinderGeometry(.04,.04,.3,12),accM); add(bp2,body,.1,1.2,-.24); const bp3=bp2.clone(); bp3.position.x=-.1; body.add(bp3); }
    /* Hals */
    limb(.062,.066,.07,skin,body,1.54);

    /* ---------- Arme ---------- */
    const longSl=c.sleeve==="lang";
    for(const [k,s] of [["L",-1],["R",1]]){ const sh=pivot(body,s*.248,1.37); J["sh"+k]=sh; sh.rotation.z=s*.12;
      const sl=new T.Mesh(new T.SphereGeometry(.084,18,12),shirtM); sl.scale.set(1,1,.95); add(sl,sh,0,-.01,0);
      limb(.068,.058,.23,longSl?shirtM:skin,sh);
      if(!longSl) tube([[.079,-.13],[.08,-.07],[.08,0]],shirtM,sh);
      if(c.kind==="trikot"){ tube([[.081,-.135],[.081,-.115]],accM,sh); }
      if(c.pads&&!c.on.umhang){} if(c.pads){ const pd=new T.Mesh(new T.SphereGeometry(.09,16,10,0,Math.PI*2,0,Math.PI/2),M(0xc9ced8,{metalness:.6,roughness:.3})); pd.scale.set(1.05,.7,1); add(pd,sh,0,.0,0); }
      const el=pivot(sh,0,-.23,0); J["el"+k]=el; el.rotation.x=-.25;
      limb(.057,.049,.2,longSl?shirtM:skin,el);
      const handM=c.gloves!=null?M(c.gloves):skin; if(c.gloves!=null) tube([[.052,-.24],[.054,-.18],[.05,-.14]],handM,el);
      const hand=new T.Mesh(new T.SphereGeometry(.062,16,12),handM); hand.scale.set(.85,1.08,.74); add(hand,el,0,-.255,0);
      const th=new T.Mesh(new T.SphereGeometry(.022,10,8),handM); th.scale.set(1,1.6,1); add(th,el,-s*.037,-.235,.026);
      J["hand"+k]=hand; }
    pv.armL=J.shL; pv.armR=J.shR;

    /* ---------- Kopf ---------- */
    const head=pivot(body,0,1.735); J.head=head; pv.head=head;
    const sg=new T.SphereGeometry(.215,44,32), sp=sg.attributes.position; for(let i=0;i<sp.count;i++){ let X=sp.getX(i),Y=sp.getY(i),Z=sp.getZ(i); if(Y<0){ const k=-Y/.215; Y*=1+k*.1; if(Z>0){ X*=1+.06*Math.sin(k*Math.PI); Z*=1+.05*Math.sin(k*Math.PI); } } sp.setXYZ(i,X,Y,Z); } sg.computeVertexNormals();
    const skull=new T.Mesh(sg,skin); skull.scale.set(1,1.02,.97); head.scale.setScalar(1.12); add(skull,head);
    for(const s of [-1,1]){ const ear=new T.Mesh(new T.SphereGeometry(.045,14,10),skin); ear.scale.set(.55,1,.8); add(ear,head,s*.212,-.02,-.005);
      const ei=new T.Mesh(new T.SphereGeometry(.024,10,8),M(SKINS[c.skin],{color:new T.Color(SKINS[c.skin]).multiplyScalar(.8)})); ei.scale.set(.4,.9,.6); add(ei,head,s*.225,-.02,.002); }
    /* Augen: Augapfel + Iris-Textur + Glanzpunkte; Lider für Blinzeln */
    const ic=document.createElement("canvas"); ic.width=512; ic.height=256; const ix=ic.getContext("2d"); /* Kugel-Abwicklung: Mitte = vorn */
    ix.fillStyle="#fbfbff"; ix.fillRect(0,0,512,256); const ec=new T.Color(EYES[c.eye]||EYES[0]); const gr=ix.createRadialGradient(256,134,4,256,134,40);
    gr.addColorStop(0,"#"+ec.clone().multiplyScalar(.55).getHexString()); gr.addColorStop(.55,"#"+ec.getHexString()); gr.addColorStop(.9,"#"+ec.clone().lerp(new T.Color(0xffffff),.15).getHexString()); gr.addColorStop(1,"#"+ec.clone().multiplyScalar(.35).getHexString());
    ix.fillStyle=gr; ix.beginPath(); ix.arc(256,134,40,0,7); ix.fill(); ix.fillStyle="#0e0806"; ix.beginPath(); ix.arc(256,134,17,0,7); ix.fill();
    ix.fillStyle="#fff"; ix.beginPath(); ix.ellipse(270,118,9,8,0,0,7); ix.fill(); ix.globalAlpha=.8; ix.beginPath(); ix.arc(244,148,4,0,7); ix.fill(); ix.globalAlpha=1;
    const irisTex=new T.CanvasTexture(ic); const eyeM=new T.MeshStandardMaterial({map:irisTex,roughness:.15});
    J.eyes=[]; for(const s of [-1,1]){ const eg=pivot(head,s*.077,.0,.166); const ball=new T.Mesh(new T.SphereGeometry(.047,24,18),eyeM); ball.rotation.y=-Math.PI/2+s*-.12; ball.rotation.set(0,s*.05,0);
      /* Textur-Mitte zeigt nach vorn: Kugel-UV u=0.25 → +z? → Iris drehen */ ball.geometry.rotateY(-Math.PI/2); eg.add(ball);
      const lid=new T.Mesh(new T.SphereGeometry(.054,20,12,0,Math.PI*2,0,Math.PI/2),skin); lid.rotation.x=-.62; eg.add(lid); eg.userData.lid=lid; J.eyes.push(eg);
      const lash=new T.Mesh(new T.TorusGeometry(.05,c.g==="m"?.008:.005,6,18,Math.PI*.9),darkM); lash.rotation.set(-.35,0,Math.PI*.05); lash.position.set(0,.005,.012); eg.add(lash); eg.userData.lash=lash;
      const br=new T.Mesh(new T.TorusGeometry(.05,.011,6,16,Math.PI*.7),M(new T.Color(HAIRC[c.hc]||0x3a2210).multiplyScalar(.85).getHex())); br.rotation.z=Math.PI*.15; br.position.set(s*.078,.072,.19); br.rotation.x=-.25; head.add(br); }
    const nose=new T.Mesh(new T.SphereGeometry(.026,14,10),skin); nose.scale.set(1.05,.85,1); add(nose,head,0,-.045,.215);
    const mouthG=pivot(head,0,-.112,.19); J.mouth=mouthG;
    const smile=new T.Mesh(new T.TorusGeometry(.04,.009,8,18,Math.PI),M(0x8e3a33)); smile.rotation.z=Math.PI; smile.scale.set(1,.75,1); smile.rotation.x=-.2; mouthG.add(smile);
    const open=new T.Mesh(new T.SphereGeometry(.03,14,10),M(0x5a1f22)); open.scale.set(1.2,.9,.5); open.visible=false; mouthG.add(open); J.mouthOpen=open; J.smile=smile;
    for(const s of [-1,1]){ const bl=new T.Mesh(new T.CircleGeometry(.032,16),new T.MeshBasicMaterial({color:0xff7a7a,transparent:true,opacity:.28,depthWrite:false})); bl.position.set(s*.118,-.06,.175); bl.rotation.y=s*.55; head.add(bl); }

    /* ---------- Haare ---------- */
    const hairG=pivot(head,0,0,0); J.hair=hairG; const capOn=c.cap&&!(c.on&&c.on.helm)&&!F.hat&&!(c.on&&c.on.krone);
    const sph=(r,par,px,py,pz,sx,sy,sz,mat)=>{ const m=new T.Mesh(new T.SphereGeometry(r,18,12),mat||hairM); m.scale.set(sx||1,sy||1,sz||1); add(m,par,px,py,pz); return m; };
    const capBase=()=>{ const top=new T.Mesh(new T.SphereGeometry(.229,36,24,0,Math.PI*2,0,1.45),hairM); top.rotation.x=-.32; add(top,hairG,0,.015,-.008);
      const back=new T.Mesh(new T.SphereGeometry(.228,36,24,Math.PI,Math.PI,.3,2.2),hairM); add(back,hairG,0,0,-.01);
      for(const s of [-1,1]) sph(.06,hairG,s*.19,.02,.03,.6,1.3,1); };
    const st=c.hair;
    if(st==="kurz"){ capBase(); for(let i=0;i<5;i++){ const a=(i-2)*.18; const t=new T.Mesh(new T.SphereGeometry(.07,14,10),hairM); t.scale.set(.85,.55,.7); t.position.set(Math.sin(a)*.17,.135-Math.abs(i-2)*.012,Math.cos(a)*.15); t.rotation.x=.6; hairG.add(t); } }
    if(st==="stachelig"){ capBase(); for(let i=0;i<11;i++){ const a=i/11*Math.PI*1.6-Math.PI*.8, b=.35+Math.random()*.45; const cn=new T.Mesh(new T.ConeGeometry(.055,.14,8),hairM);
        const d=new T.Vector3(Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b)*.9-.15).normalize(); cn.position.copy(d.clone().multiplyScalar(.215)); cn.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().add(new T.Vector3(0,.25,-.15)).normalize()); hairG.add(cn); } }
    if(st==="locken"){ const top=new T.Mesh(new T.SphereGeometry(.225,30,20,0,Math.PI*2,0,1.5),hairM); top.rotation.x=-.25; add(top,hairG,0,.01,-.01);
      const N=46; for(let i=0;i<N;i++){ const yv=1-i/(N-1)*1.25, r=Math.sqrt(Math.max(0,1-yv*yv)), th=i*2.399; const d=new T.Vector3(Math.cos(th)*r,yv,Math.sin(th)*r); if(d.z>.55&&d.y<.55) continue; if(d.y<-.25) continue;
        const b=new T.Mesh(new T.SphereGeometry(.052+Math.random()*.012,12,9),hairM); b.position.copy(d.multiplyScalar(.228)); hairG.add(b); } }
    if(st==="zopf"){ capBase(); const tieM=M(c.acc); const tie=new T.Mesh(new T.TorusGeometry(.03,.012,8,14),tieM); tie.position.set(0,.13,-.21); tie.rotation.x=.6; hairG.add(tie);
      const tail=new T.Mesh(new T.LatheGeometry([[0,0],[.045,-.02],[.06,-.1],[.055,-.2],[.035,-.28],[0,-.31]].map(([r,y])=>new T.Vector2(r,y)),18),hairM); tail.position.set(0,.14,-.235); tail.rotation.x=.45; tail.castShadow=true; hairG.add(tail); J.tail=tail;
      for(let i=0;i<4;i++){ const a=(i-1.5)*.22; const t=new T.Mesh(new T.SphereGeometry(.07,14,10),hairM); t.scale.set(.9,.45,.65); t.position.set(Math.sin(a)*.16,.14,Math.cos(a)*.15); t.rotation.x=.5; hairG.add(t); } }
    if(st==="zoepfe"){ capBase(); for(const s of [-1,1]){ const bun=sph(.07,hairG,s*.17,.04,-.08,1,1,1); const tieM=M(c.acc);
        const tail=new T.Mesh(new T.LatheGeometry([[0,0],[.04,-.02],[.05,-.08],[.045,-.16],[.025,-.22],[0,-.24]].map(([r,y])=>new T.Vector2(r,y)),16),hairM); tail.position.set(s*.2,.0,-.08); tail.rotation.z=s*.35; hairG.add(tail);
        const tie=new T.Mesh(new T.TorusGeometry(.03,.01,8,14),tieM); tie.position.set(s*.205,-.01,-.08); tie.rotation.x=Math.PI/2; tie.rotation.y=s*.35; hairG.add(tie); }
      for(let i=0;i<5;i++){ const a=(i-2)*.17; const t=new T.Mesh(new T.SphereGeometry(.07,14,10),hairM); t.scale.set(.85,.45,.65); t.position.set(Math.sin(a)*.165,.135,Math.cos(a)*.15); t.rotation.x=.55; hairG.add(t); } }
    if(st==="bob"){ capBase(); const sk=new T.Mesh(new T.LatheGeometry([[.205,.05],[.235,-.02],[.24,-.1],[.225,-.16],[.205,-.17]].map(([r,y])=>new T.Vector2(r,y)),30,Math.PI*.62,Math.PI*1.76),hairM); sk.castShadow=true; add(sk,hairG,0,0,-.01);
      const fr=new T.Mesh(new T.SphereGeometry(.224,30,12,Math.PI*1.18,Math.PI*.64,.35,.55),hairM); fr.rotation.y=Math.PI; add(fr,hairG,0,.02,.012); fr.rotation.y=0; fr.geometry.rotateY(Math.PI); }
    /* Mütze / Hut / Helm / Krone */
    if(capOn){ const cm=M(c.acc===0xffffff?c.shirt:c.acc,{roughness:.6}); const dome=new T.Mesh(new T.SphereGeometry(.238,32,18,0,Math.PI*2,0,1.25),cm); dome.rotation.x=-.18; add(dome,hairG,0,.03,-.005);
      const vis=new T.Mesh(new T.CylinderGeometry(.17,.17,.018,26,1,false,-Math.PI/2,Math.PI),cm); vis.scale.set(1,1,1.25); vis.rotation.x=.12; add(vis,hairG,0,.1,.16);
      const btn=new T.Mesh(new T.SphereGeometry(.022,10,8),cm); add(btn,hairG,0,.265,-.04);
      const lg=new T.Mesh(new T.CircleGeometry(.045,20),new T.MeshBasicMaterial({color:0xffffff})); lg.position.set(0,.165,.19); lg.rotation.x=-.5; hairG.add(lg);
      const st2=new T.Mesh(new T.CircleGeometry(.028,5),new T.MeshBasicMaterial({color:c.acc===0xffffff?0xffd23f:c.shirt})); st2.position.set(0,.166,.192); st2.rotation.x=-.5; st2.rotation.z=Math.PI/2; hairG.add(st2); }
    if(F.hat==="safari"&&!(c.on&&(c.on.helm||c.on.krone))){ const hm=M(0xd9c48c,{roughness:.8}); const crown=new T.Mesh(new T.SphereGeometry(.24,30,16,0,Math.PI*2,0,1.3),hm); add(crown,hairG,0,.045,0);
      const brim=new T.Mesh(new T.CylinderGeometry(.34,.34,.02,32),hm); add(brim,hairG,0,.075,0); const band=new T.Mesh(new T.CylinderGeometry(.235,.237,.04,30,1,true),M(0x6e5a3a)); add(band,hairG,0,.1,0); }
    if(c.band){ const bd=new T.Mesh(new T.CylinderGeometry(.226,.226,.05,32,1,true),accM); add(bd,hairG,0,.085,0); for(const s of [-1,1]){ const tl=new T.Mesh(new T.BoxGeometry(.04,.16,.012),accM); tl.position.set(s*.04,.04,-.23); tl.rotation.set(.4,0,s*.35); hairG.add(tl); } }
    if(c.on&&c.on.helm){ const hk=c.kind==="anzug"?"glas":c.kind==="ritter"?"ritter":"sport";
      if(hk==="glas"){ const gl=new T.Mesh(new T.SphereGeometry(.32,32,24),new T.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:.28,roughness:.05,metalness:.2,depthWrite:false})); add(gl,head,0,-.01,.01).castShadow=false;
        const ring=new T.Mesh(new T.TorusGeometry(.2,.035,10,28),M(0xdfe3ee)); ring.rotation.x=Math.PI/2; add(ring,head,0,-.27,0); }
      else { hairG.visible=false; const hm=M(hk==="ritter"?0xc9ced8:c.shirt,{metalness:hk==="ritter"?.75:.15,roughness:.28}); const dm=new T.Mesh(new T.SphereGeometry(.262,36,24,0,Math.PI*2,0,2.05),hm); add(dm,head,0,.0,-.01);
        const vs=new T.Mesh(new T.SphereGeometry(.266,32,16,-Math.PI*.3,Math.PI*.6,1.15,.5),hk==="ritter"?M(0x2a2f3a,{metalness:.6}):new T.MeshStandardMaterial({color:0x1b2440,roughness:.05,metalness:.5,transparent:true,opacity:.55})); vs.geometry.rotateY(Math.PI/2); add(vs,head,0,0,0).castShadow=false;
        const stp=new T.Mesh(new T.TorusGeometry(.265,.02,8,30,Math.PI),M(c.acc)); stp.rotation.y=Math.PI/2; add(stp,head,0,0,0);
        if(hk==="ritter"){ const pl=new T.Mesh(new T.ConeGeometry(.03,.16,8),M(0xffd36e,{metalness:.8})); add(pl,head,0,.29,-.02); } } }
    if(c.on&&c.on.krone){ const km=M(0xffd36e,{metalness:.8,roughness:.25,emissive:new T.Color(0x553300),emissiveIntensity:.2}); const ring=new T.Mesh(new T.CylinderGeometry(.16,.15,.07,8,1,true),km); add(ring,hairG,0,.215,-.01);
      for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const sp=new T.Mesh(new T.ConeGeometry(.025,.07,5),km); sp.position.set(Math.sin(a)*.155,.27,Math.cos(a)*.15-.01); hairG.add(sp); }
      const moon=new T.Mesh(new T.TorusGeometry(.03,.01,6,12,Math.PI*1.3),M(0xffffff,{emissive:new T.Color(0x8888ff),emissiveIntensity:.5})); moon.position.set(0,.25,.15); hairG.add(moon); }
    if(c.on&&c.on.brille){ const bm=M(0x1d1d2b,{roughness:.2}); for(const s of [-1,1]){ const lens=new T.Mesh(new T.CircleGeometry(.055,5),new T.MeshStandardMaterial({color:0x6a3cff,roughness:.05,metalness:.4,emissive:new T.Color(0x3a1c9f),emissiveIntensity:.3})); lens.rotation.z=Math.PI/2; lens.position.set(s*.078,.01,.225); head.add(lens);
        const fr=new T.Mesh(new T.TorusGeometry(.055,.008,6,5),bm); fr.rotation.z=Math.PI/2; fr.position.copy(lens.position); head.add(fr); } const br=new T.Mesh(new T.BoxGeometry(.05,.01,.01),bm); add(br,head,0,.02,.228); }
    /* Umhang */
    if(c.cape||(c.on&&c.on.umhang)){ const cg=pivot(body,0,1.44,-.13); J.cape=cg; const capeM=M(c.kind==="ritter"?0x8e1b3a:c.acc===0xffffff?0x8e1b3a:c.acc,{side:T.DoubleSide,roughness:.75});
      const geo=new T.PlaneGeometry(.46,.78,6,8); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const yy=p.getY(i), xx=p.getX(i); p.setX(i,xx*(1+(-yy+.39)*.55)); p.setZ(i,-Math.abs(xx)*.18*(.6-yy)); } geo.computeVertexNormals(); geo.translate(0,-.39,0);
      const cm=new T.Mesh(geo,capeM); cm.castShadow=true; cg.add(cm); cg.rotation.x=.12;
      if(c.kind==="ritter"){ const cl=new T.Mesh(new T.SphereGeometry(.03,10,8),M(0xffd36e,{metalness:.8})); for(const s of [-1,1]) add(cl.clone(),body,s*.12,1.44,.1); } }
    /* Myna-Platz auf der rechten Schulter */
    const anchor=new T.Vector3(.26,1.55,-.02);
    const fig={g,pv,J,cfg:c,anchor,t:Math.random()*10,blink:2+Math.random()*3,bl:0};
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; } });
    return fig; }

  /* Sekundärbewegung aus den Hüft-/Schulterwinkeln, die das Spiel setzt */
  function tick(f,dt,o){ if(!f||!f.J) return; o=o||{}; const J=f.J; f.t+=dt;
    const hl=J.hipL.rotation.x, hr=J.hipR.rotation.x, move=Math.max(Math.abs(hl),Math.abs(hr));
    const kneeFor=h=>Math.max(0,h)*1.35+move*.25+(o.air?.6:0);
    J.kneeL.rotation.x+=(kneeFor(hl)-J.kneeL.rotation.x)*Math.min(1,dt*18); J.kneeR.rotation.x+=(kneeFor(hr)-J.kneeR.rotation.x)*Math.min(1,dt*18);
    J.footL.rotation.x=-J.kneeL.rotation.x*.35-hl*.2; J.footR.rotation.x=-J.kneeR.rotation.x*.35-hr*.2;
    const al=J.shL.rotation.x, ar=J.shR.rotation.x;
    const elFor=a=>-.25-Math.max(0,-a)*.7-move*.25; J.elL.rotation.x+=(elFor(al)-J.elL.rotation.x)*Math.min(1,dt*14); if(ar>-1.4) J.elR.rotation.x+=(elFor(ar)-J.elR.rotation.x)*Math.min(1,dt*14); else J.elR.rotation.x+=(-.1-J.elR.rotation.x)*Math.min(1,dt*14);
    /* Wippen und leichte Rotation beim Laufen, Atmen im Stand */
    const ph=hl; J.body.position.y=-Math.abs(Math.cos(Math.asin(Math.max(-1,Math.min(1,ph/.9)))))*0+(move>.1?Math.abs(ph)*.045:Math.sin(f.t*2.2)*.006)-(o.air?.02:0);
    J.body.rotation.y=-hl*.18*(move>.1?1:0); J.body.rotation.x=move>.1?.06:0; J.head.rotation.y=hl*.12; J.head.rotation.z=Math.sin(f.t*1.3)*.02;
    if(J.cape) J.cape.rotation.x=.12+move*.5+Math.sin(f.t*6)*.04*(move>.1?1:.3);
    if(J.tail) J.tail.rotation.x=.45+Math.sin(f.t*7)*.12*(move>.1?1:.2);
    /* Hinsetzen (müde / Snack-Pause) und Stolpern (sofort weiter) */
    if(o.sit){ J.root.position.y+=(-.42-J.root.position.y)*Math.min(1,dt*6); J.hipL.rotation.x=J.hipR.rotation.x=-1.45; J.kneeL.rotation.x=J.kneeR.rotation.x=1.45; J.footL.rotation.x=J.footR.rotation.x=0; J.body.rotation.x=-.08; J.shL.rotation.x=J.shR.rotation.x=-.35; J.head.rotation.x=.12; }
    else { J.root.position.y*=Math.max(0,1-dt*8); J.head.rotation.x=0; }
    if(o.stumble>0){ const k=Math.sin(Math.min(1,o.stumble/.9)*Math.PI); J.body.rotation.x=.45*k; J.shL.rotation.x=-1.3*k; J.shR.rotation.x=-1.3*k; J.head.rotation.x=-.2*k; }
    /* Blinzeln */
    f.blink-=dt; if(f.blink<=0){ f.bl=.14; f.blink=2.5+Math.random()*3.5; } if(f.bl>0) f.bl-=dt; const closed=f.bl>0?Math.sin(f.bl/.14*Math.PI):0;
    for(const e of J.eyes){ e.userData.lid.rotation.x=-.62+closed*2.15; }
    /* Mund beim Sprechen */
    const tk=!!o.talk; J.mouthOpen.visible=tk&&Math.sin(f.t*18)>-.2; J.smile.visible=!J.mouthOpen.visible; if(J.mouthOpen.visible) J.mouthOpen.scale.y=.6+Math.abs(Math.sin(f.t*14))*.6; }

  /* Speichern pro Kinderprofil (gleicher Speicher wie der Spielstand → wird mit dem Elternkonto synchronisiert) */
  const KEY=()=>"rg.figur"+((window.__myna&&window.__myna.PK)?window.__myna.PK():"");
  const st=()=>window.__myna&&window.__myna.store;
  function load(){ try{ const v=st()?st().get(KEY(),null):JSON.parse(localStorage.getItem("luno."+KEY())||"null"); return Object.assign({},DEF,v||{},{owned:Object.assign({},(v&&v.owned)||{}),on:Object.assign({},(v&&v.on)||{})}); }catch(e){ return Object.assign({},DEF); } }
  function save(c){ const k={}; for(const n of ["fig","skin","hair","hc","shirt","pants","shoes","cap","nr","name","owned","on","g","eye"]) if(c[n]!==undefined) k[n]=c[n]; try{ if(st()) st().set(KEY(),k); else localStorage.setItem("luno."+KEY(),JSON.stringify(k)); }catch(e){} window.dispatchEvent(new CustomEvent("myna-figur",{detail:k})); return k; }
  const TKEY=()=>"rg.taler"+((window.__myna&&window.__myna.PK)?window.__myna.PK():"");
  const taler=()=>st()?(+st().get(TKEY(),0)||0):0, spend=n=>{ const t=taler(); if(t<n) return false; st().set(TKEY(),t-n); return true; };

  /* Bild der Figur (für Startbildschirm, Profil-Auswahl) */
  let R=null; const cache={};
  function snapshot(cfg,w,h,opt){ const T=window.THREE; if(!T) return null; opt=opt||{}; const id=JSON.stringify([cfg,w,h,opt.pose||""]); if(cache[id]) return cache[id];
    try{ if(!R){ R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); } R.setPixelRatio(1); R.setSize(w,h);
      const sc=new T.Scene(); const cam=new T.PerspectiveCamera(opt.fov||24,w/h,.1,50); const fig=build(T,cfg); sc.add(fig.g);
      if(opt.myna!==false) myna(T,fig.g,fig.anchor);
      sc.add(new T.HemisphereLight(0xffffff,0x8a7aa0,.75)); const d=new T.DirectionalLight(0xffffff,.85); d.position.set(2,4,5); sc.add(d); const r2=new T.DirectionalLight(0xbfd8ff,.35); r2.position.set(-3,2,-2); sc.add(r2);
      fig.g.rotation.y=opt.ry!=null?opt.ry:-.35; if(opt.pose==="wave"){ fig.J.shL.rotation.z=-2.5; fig.J.elL.rotation.z=-.5; fig.J.shR.rotation.x=.15; }
      if(opt.pose==="kick"){ fig.J.hipR.rotation.x=-.9; fig.J.kneeR.rotation.x=.3; fig.J.hipL.rotation.x=.15; fig.J.shL.rotation.x=-.6; fig.J.shR.rotation.x=.5; }
      if(opt.ball){ const bm=new T.Mesh(new T.SphereGeometry(.15,24,16),new T.MeshStandardMaterial({map:ballTex(T),roughness:.4})); bm.position.set(-.25,.15,.35); sc.add(bm); }
      const top=opt.head?1.95:2.12, bot=opt.head?1.25:-.05; cam.position.set(0,(top+bot)/2,(top-bot)/2/Math.tan(cam.fov*Math.PI/360)*1.08); cam.lookAt(0,(top+bot)/2,0);
      R.render(sc,cam); const url=R.domElement.toDataURL("image/png"); cache[id]=url; sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); return url; }catch(e){ console.warn("Figur.snapshot",e); return null; } }
  function ballTex(T){ const cv=document.createElement("canvas"); cv.width=256; cv.height=128; const x=cv.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,256,128); x.fillStyle="#1d1d2b";
    for(const [px,py] of [[40,64],[128,30],[128,100],[216,64],[84,10],[172,10],[84,118],[172,118]]){ x.beginPath(); for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; x.lineTo(px+Math.cos(a)*16,py+Math.sin(a)*14); } x.fill(); } return new T.CanvasTexture(cv); }
  /* kleine Myna (Beo) für Vorschau-Bilder; im Spiel baut index.html seine eigene (mit Nicken/Flattern) */
  function myna(T,par,anc){ const g=new T.Group(); g.position.copy(anc); par.add(g); const B=new T.MeshStandardMaterial({color:0x141420,roughness:.25,metalness:.25});
    const b=new T.Mesh(new T.SphereGeometry(.1,18,14),B); b.scale.set(.9,.95,1.25); g.add(b); const h=new T.Mesh(new T.SphereGeometry(.07,16,12),B); h.position.set(0,.1,.06); g.add(h);
    const be=new T.Mesh(new T.ConeGeometry(.026,.08,10),new T.MeshStandardMaterial({color:0xff9a1c,roughness:.4})); be.rotation.x=Math.PI/2; be.position.set(0,.09,.14); g.add(be);
    for(const s of [-1,1]){ const y=new T.Mesh(new T.SphereGeometry(.025,10,8),new T.MeshStandardMaterial({color:0xffd21c})); y.scale.set(.6,1,1); y.position.set(s*.05,.1,.04); g.add(y);
      const e=new T.Mesh(new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:0xffffff})); e.position.set(s*.04,.125,.1); g.add(e); }
    const tl=new T.Mesh(new T.ConeGeometry(.05,.15,8),B); tl.rotation.x=-2.2; tl.position.set(0,-.03,-.15); g.add(tl); g.rotation.y=.3; return g; }

  window.Figur={build,tick,load,save,snapshot,full,taler,spend,FIGS,EXTRAS,SKINS,HAIRS,HAIRC,DEF};
})();
