/* MynaLingua – Figuren v2 (eigene Designs, keine bekannten Figuren/Marken)
   Klar Junge oder Mädchen: eigene Gesichtszüge (Kinn, Wangen, Nase, Augen, Mund, Ohren), sichtbare Frisuren mit Volumen,
   sportlicher Körperbau (Muskeln an Armen und Beinen, bei Jungen breitere Schultern), realistischere Proportionen
   (kleinerer Kopf, längere Arme und Beine, Hände mit Fingern, Schuhe).
   Standard-Junge = der ursprüngliche Luno (stachelige dunkelbraune Haare, Schweissband, türkises Trikot mit orangem Streifen und Kragen,
   dunkelblaue Hose, dunkle Schuhe mit gelben Stollen, Fussball).
   API: Figur.build(THREE,cfg) → {g, pv, J, cfg, anchor} · Figur.tick(fig,dt,{talk,air,sit,stumble}) · Figur.cheer(fig)
        Figur.load()/save(cfg) · Figur.snapshot(cfg,w,h,opt) · Figur.FIGS / LIST(g) / HAIRS_B / HAIRS_M / HAIRC / SKINS / EXTRAS */
(function(){
  const SKINS=[0xf3cfb0,0xeab58e,0xc98d62,0x9a6440,0x6b4229];
  const HAIRC=[0x2b1a12,0x4a2c1a,0x8a5229,0xd9a24a,0xb8452a,0x1d1d2b];
  const HAIRS_B=[["luno","Stachelig (Luno)"],["kurz","Kurz"],["undercut","Undercut"],["kurzlocken","Kurze Locken"],["capback","Cap nach hinten"]];
  const HAIRS_M=[["zopf","Pferdeschwanz"],["zoepfe","Zöpfe"],["locken","Lange Locken"],["dutt","Dutt"],["haarband","Lang mit Haarband"]];
  const EYES=[0x4a2a16,0x2d5d8a,0x3b6b3b,0x2a1a10];
  /* Gesichter: jaw = eckiges Kinn (Jungen), cheek = weiche Wangen, nose/mouth/ear/brow eigene Formen */
  const FACES={
    luno:{jaw:1,cheek:0,nose:"gerade",mouth:"grinsen",ear:1,brow:"dicht",eye:.95},
    leo:{jaw:.8,cheek:.1,nose:"breit",mouth:"lachen",ear:1.1,brow:"dicht",eye:.9},
    timo:{jaw:.9,cheek:0,nose:"knopf",mouth:"grinsen",ear:.95,brow:"gerade",eye:.9},
    nico:{jaw:.85,cheek:.1,nose:"gerade",mouth:"staunen",ear:1,brow:"hoch",eye:1},
    mia:{jaw:0,cheek:.8,nose:"knopf",mouth:"lachen",ear:.85,brow:"fein",eye:1.08},
    lea:{jaw:.1,cheek:.6,nose:"gerade",mouth:"laecheln",ear:.85,brow:"fein",eye:1.05},
    zoe:{jaw:0,cheek:.9,nose:"breit",mouth:"grinsen",ear:.9,brow:"fein",eye:1.1},
    ela:{jaw:.15,cheek:.5,nose:"knopf",mouth:"staunen",ear:.85,brow:"fein",eye:1.05}};
  /* Grundfiguren pro Geschlecht */
  const FIGS={
    b_fussball:{g:"b",n:"Luno, Fussballer",e:"⚽",skin:0,hair:"luno",hc:0,shirt:0x5ee6c4,pants:0x2a2160,shoes:0x2a2160,acc:0xff8a4c,band:0xff8a4c,cap:false,sleeve:"kurz",legs:"kurz",socks:"lang",kind:"trikot",face:"luno",nr:10},
    b_astro:{g:"b",n:"Astronaut",e:"🚀",skin:2,hair:"kurz",hc:1,shirt:0xf2f4fa,pants:0xf2f4fa,shoes:0x9aa3b8,acc:0xff8a1c,cap:false,sleeve:"lang",legs:"lang",kind:"anzug",gloves:0xe2e6f0,face:"nico"},
    b_renn:{g:"b",n:"Rennfahrer",e:"🏎️",skin:4,hair:"kurzlocken",hc:5,shirt:0xe63946,pants:0xe63946,shoes:0x1b1b2e,acc:0xffd23f,cap:false,sleeve:"lang",legs:"lang",kind:"overall",gloves:0x22252e,face:"leo",nr:7},
    b_forscher:{g:"b",n:"Forscher",e:"🧭",skin:1,hair:"capback",hc:2,shirt:0x8fbf6a,pants:0x6e5a3a,shoes:0x6b3f22,acc:0xff8a4c,cap:true,sleeve:"kurz",legs:"kurz",socks:"kurz",kind:"forscher",face:"timo"},
    b_ninja:{g:"b",n:"Ninja-Sportler",e:"🥋",skin:3,hair:"undercut",hc:0,shirt:0x2b2d42,pants:0x2b2d42,shoes:0xf2f2f2,acc:0x1f7ae0,cap:false,sleeve:"lang",legs:"lang",kind:"ninja",face:"timo"},
    b_ritter:{g:"b",n:"Mond-Ritter",e:"🌙",skin:1,hair:"luno",hc:3,shirt:0x3a49b8,pants:0x5b6170,shoes:0x3b2a20,acc:0xffd36e,cap:false,sleeve:"lang",legs:"lang",kind:"ritter",pads:true,cape:true,face:"nico"},
    m_fussball:{g:"m",n:"Fussballerin",e:"⚽",skin:1,hair:"zopf",hc:1,shirt:0x7b3fe4,pants:0x2a2160,shoes:0xf2f2f2,acc:0xffd23f,cap:false,sleeve:"kurz",legs:"kurz",socks:"lang",kind:"trikot",face:"mia",nr:9,tie:0xffd23f},
    m_astro:{g:"m",n:"Astronautin",e:"🚀",skin:3,hair:"zoepfe",hc:0,shirt:0xf2f4fa,pants:0xf2f4fa,shoes:0x9aa3b8,acc:0xff5fa2,cap:false,sleeve:"lang",legs:"lang",kind:"anzug",gloves:0xe2e6f0,face:"zoe",tie:0xff5fa2},
    m_renn:{g:"m",n:"Rennfahrerin",e:"🏎️",skin:0,hair:"locken",hc:4,shirt:0x1f7ae0,pants:0x1f7ae0,shoes:0x1b1b2e,acc:0xffd23f,cap:false,sleeve:"lang",legs:"lang",kind:"overall",gloves:0x22252e,face:"lea",nr:3},
    m_forscher:{g:"m",n:"Forscherin",e:"🧭",skin:2,hair:"dutt",hc:2,shirt:0xc9b07a,pants:0x6e5a3a,shoes:0x6b3f22,acc:0x2e7d4f,cap:false,sleeve:"kurz",legs:"kurz",socks:"kurz",kind:"forscher",face:"ela",tie:0x2e7d4f},
    m_ninja:{g:"m",n:"Ninja-Sportlerin",e:"🥋",skin:4,hair:"haarband",hc:5,shirt:0x2b2d42,pants:0x2b2d42,shoes:0xf2f2f2,acc:0xe63946,cap:false,sleeve:"lang",legs:"lang",kind:"ninja",face:"mia",tie:0xe63946},
    m_ritter:{g:"m",n:"Mond-Ritterin",e:"🌙",skin:0,hair:"zopf",hc:3,shirt:0x8e3ab8,pants:0x5b6170,shoes:0x3b2a20,acc:0xffd36e,cap:false,sleeve:"lang",legs:"lang",kind:"ritter",pads:true,cape:true,face:"lea",tie:0xffd36e}};
  const ALIAS={fussball:"b_fussball",astronaut:"m_astro",rennfahrer:"b_renn",forscher:"m_forscher",ninja:"m_ninja",ritter:"b_ritter"};
  const LIST=g=>Object.keys(FIGS).filter(k=>FIGS[k].g===g);
  const EXTRAS={schuhe:{n:"Leuchtschuhe",e:"👟",preis:120},umhang:{n:"Umhang",e:"🦸",preis:180},helm:{n:"Helm",e:"⛑️",preis:220},brille:{n:"Sternenbrille",e:"🕶️",preis:150},krone:{n:"Mond-Krone",e:"👑",preis:300}};
  const DEF={fig:"b_fussball",name:"",owned:{},on:{}};
  function full(cIn){ const c=Object.assign({},DEF,cIn||{}); if(ALIAS[c.fig]) c.fig=ALIAS[c.fig]; if(!FIGS[c.fig]) c.fig=DEF.fig; const F=FIGS[c.fig]; const o={};
    for(const k of ["skin","hair","hc","shirt","pants","shoes","cap","nr"]) o[k]=c[k]!=null?c[k]:F[k];
    if(F.g==="b"&&!HAIRS_B.some(h=>h[0]===o.hair)) o.hair=F.hair; if(F.g==="m"&&!HAIRS_M.some(h=>h[0]===o.hair)) o.hair=F.hair;
    o.eye=c.eye!=null?c.eye:(o.skin>=3?3:0); if(o.nr==null) o.nr=10;
    return Object.assign({},F,c,o,{F,g:F.g,face:FACES[F.face]||FACES.luno}); }
  const hexs=n=>"#"+(n>>>0).toString(16).padStart(6,"0");

  function build(T,cfgIn){ const c0=full(cfgIn);
    /* 1.0.5 (Ryans Wunsch): wieder die Figur aus 1.0.3 – runder Kopf, gleicher Körper, gleiche Proportionen, gleicher Stil (buildAlt, unverändert).
       Die Figur mit Skelett aus 1.0.4 (js/figur3d.js) bleibt abgeschaltet im Code; nur zum Vergleich: window.MYNA_FIGUR_NEU=true. */
    if(window.MYNA_FIGUR_NEU===true&&window.Figur3D&&Figur3D.ok()&&!(cfgIn&&cfgIn.alt)){ try{ return Figur3D.build(T,c0); }catch(e){ console.warn("[Figur] Figur mit Skelett nicht möglich – bisherige Figur",e); } }
    return buildAlt(T,c0); }
  function buildAlt(T,c){ const F=c.F, FC=c.face, boy=c.g==="b", g=new T.Group(), root=new T.Group(); g.add(root); const pv={}, J={root,swing:[]};
    const M=(col,o)=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.62,metalness:0},o||{}));
    const skinC=SKINS[c.skin]!=null?SKINS[c.skin]:SKINS[1]; const skin=M(skinC,{roughness:.55}); skin.emissive=new T.Color(0x3a1408); skin.emissiveIntensity=.07;
    const skinD=M(new T.Color(skinC).multiplyScalar(.86).getHex(),{roughness:.6});
    const hairCol=HAIRC[c.hc]!=null?HAIRC[c.hc]:HAIRC[1]; const hairM=M(hairCol,{roughness:.42}); const hairHi=M(new T.Color(hairCol).lerp(new T.Color(0xffffff),.18).getHex(),{roughness:.4});
    const shirtM=M(c.shirt,{roughness:.7}), pantsM=M(c.pants,{roughness:.72}), shoeM=M(c.shoes,{roughness:.45});
    const accM=M(c.acc,{roughness:.5}), whiteM=M(0xffffff,{roughness:.35}), darkM=M(0x20182a,{roughness:.5});
    const glow=c.on&&c.on.schuhe; if(glow){ shoeM.emissive=new T.Color(0x39f2ff); shoeM.emissiveIntensity=.55; }
    const add=(m,par,x,y,z)=>{ m.position.set(x||0,y||0,z||0); m.castShadow=true; (par||root).add(m); return m; };
    const pivot=(par,x,y,z)=>{ const p=new T.Group(); p.position.set(x,y,z||0); par.add(p); return p; };
    const lathe=(pts,seg,mat)=>new T.Mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(Math.max(.0001,r),y)),seg||28),mat);
    const tube=(pts,mat,par,y0)=>{ const m=lathe(pts,26,mat); m.position.y=y0||0; m.castShadow=true; par.add(m); return m; };
    /* Glied mit Muskel: vom Gelenk (oben) nach unten, Radius oben r0, unten r1, Wölbung bulge bei Position bp (0=oben, 1=unten) */
    const limb=(r0,r1,L,mat,par,bulge,bp,y0)=>{ const P=[], n=6;
      for(let i=0;i<=n;i++){ const a=-Math.PI/2+Math.PI/2*i/n; P.push([Math.cos(a)*r1,-L+Math.sin(a)*r1]); }
      for(let i=1;i<10;i++){ const t=i/10, y=-L*(1-t), u=1-t; const r=r1+(r0-r1)*t+(bulge||0)*Math.exp(-Math.pow((u-(bp||.4))/.2,2)); P.push([r,y]); }
      for(let i=0;i<=n;i++){ const a=Math.PI/2*i/n; P.push([Math.cos(a)*r0,Math.sin(a)*r0]); }
      const m=lathe(P,22,mat); m.position.y=y0||0; m.castShadow=true; par.add(m); return m; };
    const sph=(r,mat,par,x,y,z,sx,sy,sz,ws,hs)=>{ const m=new T.Mesh(new T.SphereGeometry(r,ws||18,hs||12),mat); m.scale.set(sx||1,sy||1,sz||1); add(m,par,x,y,z); return m; };

    /* ---------- Beine (lang, sportlich, Wadenmuskel) ---------- */
    const longLegs=c.legs==="lang", HIP=.865, TH=.4, SH=.375;
    for(const [k,s] of [["L",-1],["R",1]]){ const hip=pivot(root,s*(boy?.1:.095),HIP); J["hip"+k]=hip;
      limb(boy?.092:.088,.066,TH,longLegs?pantsM:skin,hip,boy?.012:.008,.35);
      if(!longLegs) tube([[.104,-.17],[.108,-.1],[.106,0],[.06,.05]],pantsM,hip); else tube([[.084,-TH],[.094,-.2],[.102,-.05],[.06,.05]],pantsM,hip);
      const knee=pivot(hip,0,-TH,0); J["knee"+k]=knee;
      limb(.066,.046,SH,longLegs?pantsM:skin,knee,boy?.016:.011,.32);
      if(!longLegs){ const sockH=c.socks==="lang"?.25:.09; tube([[.05,-SH],[.06,-SH+sockH*.4],[.072,-SH+sockH],[.066,-SH+sockH+.012]],whiteM,knee);
        if(c.kind==="trikot") tube([[.068,-SH+sockH-.055],[.07,-SH+sockH-.03]],M(c.fig==="b_fussball"?0x5ee6c4:c.shirt),knee); }
      else tube([[.05,-SH],[.058,-SH+.05]],pantsM,knee);
      if(c.kind==="anzug") tube([[.07,-SH+.02],[.072,-SH+.1]],accM,knee);
      /* Schuh: Sohle, Kappe, Schnürung; Fussballschuh mit gelben Stollen */
      const foot=pivot(knee,0,-SH,0); J["foot"+k]=foot;
      sph(.06,shoeM,foot,0,-.03,.045,1,.75,1.9,20,12); sph(.055,shoeM,foot,0,-.04,.13,1.05,.7,.9,16,10);
      const solM=glow?M(0x7ff6ff,{emissive:new T.Color(0x39f2ff),emissiveIntensity:.9}):M(c.fig==="b_fussball"?0x1b1440:0xf2f2f2);
      const sole=new T.Mesh(new T.CylinderGeometry(.064,.064,.03,20),solM); sole.scale.set(1,1,2.05); add(sole,foot,0,-.07,.06);
      if(c.kind==="trikot") for(const z of [-.04,.02,.09,.15]) for(const xx of [-.03,.03]){ const st=new T.Mesh(new T.CylinderGeometry(.009,.007,.02,8),M(0xffd36e)); add(st,foot,xx,-.09,z); }
      const lace=new T.Mesh(new T.BoxGeometry(.05,.008,.07),whiteM); lace.rotation.x=-.35; add(lace,foot,0,.005,.07);
      if(c.kind==="trikot"||c.kind==="ninja"){ const sw=new T.Mesh(new T.TorusGeometry(.04,.007,6,16,Math.PI),M(c.acc)); sw.rotation.y=s*Math.PI/2; sw.position.set(s*.061,-.02,.06); sw.scale.set(1,.6,1.5); foot.add(sw); } }
    pv.legL=J.hipL; pv.legR=J.hipR;

    /* ---------- Rumpf: Jungen V-Form mit breiteren Schultern ---------- */
    /* 1.0.3: Rumpf dreht sich um die Hüfte (nicht um die Füsse) → beim Bücken/Greifen keine Lücke an der Hüfte; Becken-Füllstück schliesst die Hose */
    const bodyP=pivot(root,0,HIP,0); const body=pivot(bodyP,0,-HIP,0); J.body=bodyP; J.bodyY=HIP;
    pantsM.side=T.DoubleSide; const becken=sph(.185,pantsM,root,0,HIP+.035,0,1,.62,.8,20,14); becken.castShadow=false;
    const shorts=tube([[0,.78],[.15,.785],[.19,.83],[.2,.9],[.19,.97],[.175,1.01]],pantsM,body); shorts.scale.z=.78;
    const cv=document.createElement("canvas"); cv.width=512; cv.height=256; const x=cv.getContext("2d"); x.fillStyle=hexs(c.shirt); x.fillRect(0,0,512,256); const acc=hexs(c.acc);
    if(c.kind==="trikot"){ x.fillStyle=acc; x.fillRect(0,118,512,26); /* oranger Querstreifen wie beim ersten Luno */
      x.fillStyle="#ffd36e"; x.beginPath(); x.arc(470,70,16,0,7); x.fill(); x.fillStyle="rgba(0,0,0,.08)"; x.fillRect(150,0,60,256); x.fillRect(302,0,60,256);
      x.fillStyle="#fff8ea"; x.strokeStyle="#2a2160"; x.lineWidth=5; x.font="900 84px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.strokeText(String(c.nr),256,190); x.fillText(String(c.nr),256,190);
      x.font="900 54px sans-serif"; x.strokeText(String(c.nr),40,196); x.fillText(String(c.nr),40,196); x.strokeText(String(c.nr),552,196); x.fillText(String(c.nr),552,196);
      if(c.name){ x.font="900 30px sans-serif"; x.lineWidth=4; x.strokeText(String(c.name).toUpperCase().slice(0,10),256,64); x.fillText(String(c.name).toUpperCase().slice(0,10),256,64); } }
    if(c.kind==="anzug"){ x.fillStyle="#dfe3ee"; x.fillRect(0,0,512,40); x.fillStyle=acc; x.fillRect(0,150,512,14); x.fillStyle="#2f6fd6"; x.fillRect(-40,70,80,60); x.fillRect(472,70,80,60); x.fillStyle="#ff4d6d"; x.fillRect(-30,80,16,16); x.fillStyle="#5ee6c4"; x.fillRect(-6,80,16,16); x.fillStyle="#ffd23f"; x.fillRect(18,80,16,16); }
    if(c.kind==="overall"){ x.fillStyle=acc; x.fillRect(-14,0,28,256); x.fillRect(498,0,28,256); x.fillStyle="#fff"; x.fillRect(104,0,12,256); x.fillRect(396,0,12,256); x.beginPath(); x.arc(256,110,46,0,7); x.fill(); x.fillStyle="#111"; x.font="900 60px sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(String(c.nr),256,112); x.beginPath(); x.fillStyle="#fff"; x.arc(64,90,18,0,7); x.fill(); x.fillStyle="#111"; x.font="900 22px sans-serif"; x.fillText(String(c.nr),64,91); }
    if(c.kind==="forscher"){ x.fillStyle="rgba(0,0,0,.14)"; x.fillRect(-46,96,40,40); x.fillRect(6,96,40,40); x.fillStyle="#6e5a3a"; x.fillRect(0,214,512,42); x.fillStyle="rgba(255,255,255,.25)"; x.fillRect(-4,0,8,214); x.fillRect(508,0,8,214); }
    if(c.kind==="ninja"){ x.fillStyle=acc; x.fillRect(0,40,512,30); x.fillStyle="#3a3d58"; x.beginPath(); x.moveTo(-80,256); x.lineTo(0,120); x.lineTo(80,256); x.fill(); x.beginPath(); x.moveTo(432,256); x.lineTo(512,120); x.lineTo(592,256); x.fill(); }
    if(c.kind==="ritter"){ x.fillStyle=acc; x.fillRect(0,40,512,10); x.fillRect(0,236,512,20); x.beginPath(); x.arc(0,140,44,0,7); x.fill(); x.beginPath(); x.arc(512,140,44,0,7); x.fill(); x.fillStyle=hexs(c.shirt); x.beginPath(); x.arc(16,128,40,0,7); x.fill(); x.beginPath(); x.arc(528,128,40,0,7); x.fill(); }
    const shirtTex=new T.CanvasTexture(cv); shirtTex.anisotropy=4; const shirtTexM=M(0xffffff,{map:shirtTex,roughness:.72,side:T.DoubleSide});
    const W=boy?1:.92; /* Schulterbreite */
    const torso=tube([[.172,.95],[.176,1.0],[.168,1.07],[.178*W+.01,1.16],[.198*W+.012,1.26],[.21*W+.012,1.35],[.2*W+.01,1.42],[.15,1.475],[.07,1.5]],shirtTexM,body); torso.scale.z=.72;
    if(c.kind==="trikot"||c.kind==="forscher"){ const col=new T.Mesh(new T.TorusGeometry(.066,.017,8,24),accM); col.rotation.x=Math.PI/2; col.scale.y=.82; add(col,body,0,1.49,0); }
    if(c.kind==="ninja"){ const belt=tube([[.18,1.0],[.182,1.04]],accM,body); belt.scale.z=.76; sph(.03,accM,body,.07,1.02,.13); }
    if(c.kind==="forscher"){ const bn=pivot(body,0,1.25,.155); for(const s of [-1,1]){ const t=new T.Mesh(new T.CylinderGeometry(.026,.03,.07,14),darkM); t.rotation.x=Math.PI/2; add(t,bn,s*.03,0,0); } }
    if(c.kind==="anzug"){ const bp=new T.Mesh(new T.BoxGeometry(.26,.32,.11),M(0xdfe3ee)); add(bp,body,0,1.24,-.16); const b2=new T.Mesh(new T.CylinderGeometry(.035,.035,.28,12),accM); add(b2,body,.09,1.26,-.22); const b3=b2.clone(); b3.position.x=-.09; body.add(b3); }
    limb(.056,.06,.07,skin,body,0,0,1.57); /* Hals */

    /* ---------- Arme: länger, Bizeps; Hände mit Fingern ---------- */
    const longSl=c.sleeve==="lang", SHX=boy?.262:.238;
    for(const [k,s] of [["L",-1],["R",1]]){ const sh=pivot(body,s*SHX,1.45); J["sh"+k]=sh; sh.rotation.z=s*.1;
      sph(boy?.08:.07,shirtM,sh,0,-.005,0,1,1,.95);
      limb(boy?.064:.056,.05,.3,longSl?shirtM:skin,sh,boy?.014:.007,.38);
      if(!longSl){ tube([[.078,-.14],[.08,-.07],[.08,0]],shirtM,sh); if(c.kind==="trikot") tube([[.081,-.145],[.081,-.12]],accM,sh); }
      if(c.pads){ const pd=new T.Mesh(new T.SphereGeometry(.09,16,10,0,Math.PI*2,0,Math.PI/2),M(0xc9ced8,{metalness:.6,roughness:.3})); pd.scale.set(1.05,.7,1); add(pd,sh,0,.005,0); }
      const el=pivot(sh,0,-.3,0); J["el"+k]=el; el.rotation.x=-.25;
      limb(.05,.04,.26,longSl?shirtM:skin,el,boy?.01:.006,.3);
      const handM=c.gloves!=null?M(c.gloves):skin; if(c.gloves!=null) tube([[.046,-.27],[.05,-.2],[.046,-.16]],handM,el);
      const hd=pivot(el,0,-.29,0); J["hand"+k]=hd;
      sph(.045,handM,hd,0,-.01,0,.9,1.05,.55); for(let i=0;i<4;i++){ const f=new T.Mesh(new T.CylinderGeometry(.011,.01,.05,8),handM); f.position.set(-.03+i*.02,-.06,.008); f.rotation.x=.25; hd.add(f); sph(.0105,handM,hd,-.03+i*.02,-.086,.015); }
      const th=new T.Mesh(new T.CylinderGeometry(.012,.011,.045,8),handM); th.position.set(-s*.045,-.025,.02); th.rotation.z=s*.7; hd.add(th); }
    pv.armL=J.shL; pv.armR=J.shR;

    /* ---------- Kopf: eigene Form pro Gesicht ---------- */
    const head=pivot(body,0,1.765); J.head=head; pv.head=head; const R=.172;
    const sg=new T.SphereGeometry(R,48,36), sp=sg.attributes.position;
    for(let i=0;i<sp.count;i++){ let X=sp.getX(i),Y=sp.getY(i),Z=sp.getZ(i); const yn=Y/R;
      Y*=boy?1.03:1.03; if(yn<0){ const k=-yn; Y*=1+k*(boy?.08:.04);
        X*=1+FC.cheek*.07*Math.sin(Math.min(1,k*1.6)*Math.PI*.8); if(FC.jaw>0&&k>.35){ const kk=(k-.35)/.65; X*=1-.12*kk*(1-FC.jaw*.55); } /* Kinn: Jungen kantiger */
        if(Z>0) Z*=1+FC.cheek*.05*Math.sin(k*Math.PI); if(Z>0&&k>.6) Z+=FC.jaw*.012*(k-.6)/.4; }
      sp.setXYZ(i,X,Y,Z); } sg.computeVertexNormals();
    const skull=new T.Mesh(sg,skin); skull.scale.set(boy?.97:1,1,.95); add(skull,head);
    for(const s of [-1,1]){ const er=FC.ear; sph(.036*er,skin,head,s*.163,-.01,-.005,.5,1.05,.78); sph(.02*er,skinD,head,s*.172,-.01,0,.4,.8,.55); }
    /* Augen */
    const ic=document.createElement("canvas"); ic.width=512; ic.height=256; const ix=ic.getContext("2d");
    ix.fillStyle="#fbfbff"; ix.fillRect(0,0,512,256); const ec=new T.Color(EYES[c.eye]||EYES[0]); const gr=ix.createRadialGradient(256,134,4,256,134,40);
    gr.addColorStop(0,"#"+ec.clone().multiplyScalar(.55).getHexString()); gr.addColorStop(.55,"#"+ec.getHexString()); gr.addColorStop(.9,"#"+ec.clone().lerp(new T.Color(0xffffff),.15).getHexString()); gr.addColorStop(1,"#"+ec.clone().multiplyScalar(.35).getHexString());
    ix.fillStyle=gr; ix.beginPath(); ix.arc(256,134,40,0,7); ix.fill(); ix.fillStyle="#0e0806"; ix.beginPath(); ix.arc(256,134,17,0,7); ix.fill();
    ix.fillStyle="#fff"; ix.beginPath(); ix.ellipse(270,118,9,8,0,0,7); ix.fill(); ix.globalAlpha=.8; ix.beginPath(); ix.arc(244,148,4,0,7); ix.fill(); ix.globalAlpha=1;
    const eyeM=new T.MeshStandardMaterial({map:new T.CanvasTexture(ic),roughness:.15}); const ES=.036*FC.eye, EX=boy?.058:.06;
    J.eyes=[]; for(const s of [-1,1]){ const eg=pivot(head,s*EX,.012,.142); const ball=new T.Mesh(new T.SphereGeometry(ES,24,18),eyeM); ball.geometry.rotateY(-Math.PI/2); ball.rotation.y=s*.05; if(!boy) ball.scale.set(1,1.08,1); else ball.scale.set(1.05,.92,1); eg.add(ball);
      const lid=new T.Mesh(new T.SphereGeometry(ES*1.08,20,12,0,Math.PI*2,0,Math.PI/2),skin); lid.rotation.x=boy?-.58:-.64; eg.add(lid); eg.userData.lid=lid; eg.userData.open=boy?-.58:-.64; J.eyes.push(eg);
      if(!boy){ const lash=new T.Mesh(new T.TorusGeometry(ES*1.02,.006,6,18,Math.PI*.85),darkM); lash.rotation.set(-.3,0,Math.PI*.07); lash.position.z=.008; eg.add(lash);
        for(const a of [.15,.5,.85]){ const l=new T.Mesh(new T.ConeGeometry(.0045,.024,4),darkM); const ang=Math.PI*(.07+a*.85); const px=Math.cos(ang)*ES*1.05; l.position.set(s<0?-px:px,Math.sin(ang)*ES*1.05,.014); l.rotation.z=(s<0?Math.PI-ang:ang)-Math.PI/2; eg.add(l); } } }
    /* Augenbrauen */
    const browM=M(new T.Color(hairCol).multiplyScalar(.8).getHex());
    for(const s of [-1,1]){ let br;
      if(FC.brow==="dicht"){ br=new T.Mesh(new T.BoxGeometry(.062,.017,.02),browM); br.rotation.z=s*-.18; br.position.set(s*EX,.058,.158); }
      else if(FC.brow==="gerade"){ br=new T.Mesh(new T.BoxGeometry(.058,.013,.018),browM); br.rotation.z=s*-.05; br.position.set(s*EX,.06,.157); }
      else if(FC.brow==="hoch"){ br=new T.Mesh(new T.TorusGeometry(.036,.008,6,14,Math.PI*.7),browM); br.rotation.z=Math.PI*.15; br.position.set(s*EX,.052,.155); }
      else { br=new T.Mesh(new T.TorusGeometry(.036,.0055,6,14,Math.PI*.75),browM); br.rotation.z=Math.PI*.12; br.position.set(s*EX,.05,.156); }
      br.rotation.x=-.25; head.add(br); }
    /* Nase */
    if(FC.nose==="knopf") sph(.02,skin,head,0,-.03,.17,1,.85,.9);
    else if(FC.nose==="breit"){ sph(.024,skin,head,0,-.035,.168,1.35,.8,.85); for(const s of [-1,1]) sph(.011,skinD,head,s*.016,-.042,.17); }
    else { const nb=new T.Mesh(new T.CylinderGeometry(.011,.018,.05,10),skin); nb.rotation.x=-.45; add(nb,head,0,-.012,.163); sph(.018,skin,head,0,-.038,.172,1.1,.85,.9); }
    /* Mund mit Ausdruck */
    const mouthG=pivot(head,0,-.082,.158); mouthG.rotation.x=-.4; J.mouth=mouthG; const mdark=new T.MeshBasicMaterial({color:0x6e2730}), tooth=new T.MeshBasicMaterial({color:0xffffff}), tongue=new T.MeshBasicMaterial({color:0xe8707a});
    const exprBuild=ex=>{ const grp=new T.Group(); mouthG.add(grp);
      if(ex==="laecheln"){ const sm=new T.Mesh(new T.TorusGeometry(.03,.0065,8,18,Math.PI),M(0x8e3a33)); sm.rotation.z=Math.PI; sm.scale.set(1,.7,1); grp.add(sm); }
      else if(ex==="staunen"){ const o=new T.Mesh(new T.CircleGeometry(.016,18),mdark); o.scale.set(1,1.3,1); grp.add(o); }
      else { const w=ex==="lachen"?.046:.044, h=ex==="lachen"?.04:.028;
        const s1=new T.Shape(); s1.moveTo(-w,.004); s1.quadraticCurveTo(0,.012,w,.004); s1.quadraticCurveTo(w*.8,-h,0,-h); s1.quadraticCurveTo(-w*.8,-h,-w,.004); grp.add(new T.Mesh(new T.ShapeGeometry(s1,12),mdark));
        const s2=new T.Shape(); s2.moveTo(-w*.85,.003); s2.quadraticCurveTo(0,.01,w*.85,.003); s2.lineTo(w*.78,-.008); s2.quadraticCurveTo(0,-.002,-w*.78,-.008); const t=new T.Mesh(new T.ShapeGeometry(s2,10),tooth); t.position.z=.001; grp.add(t);
        if(ex==="lachen"){ const tg=new T.Mesh(new T.CircleGeometry(.016,14),tongue); tg.scale.set(1.3,.6,1); tg.position.set(0,-h*.72,.001); grp.add(tg); } }
      return grp; };
    J.smile=exprBuild(FC.mouth); J.mouthOpen=exprBuild("lachen"); J.mouthOpen.visible=false;
    if(!boy||FC.cheek>.3) for(const s of [-1,1]){ const bl=new T.Mesh(new T.CircleGeometry(.024,16),new T.MeshBasicMaterial({color:0xff7a7a,transparent:true,opacity:.22,depthWrite:false})); bl.position.set(s*.094,-.045,.142); bl.rotation.y=s*.55; head.add(bl); }

    /* ---------- Haare: sichtbar, mit Volumen ---------- */
    const hairG=pivot(head,0,0,0); J.hair=hairG; const HR=R*1.08;
    const helmOn=c.on&&c.on.helm, crownOn=c.on&&c.on.krone;
    const cap=(thetaLen,rot,mat,r)=>{ const m=new T.Mesh(new T.SphereGeometry(r||HR,40,24,0,Math.PI*2,0,thetaLen),mat||hairM); m.rotation.x=rot||0; add(m,hairG,0,.012,-.006); m.scale.set(boy?.98:1,1.04,.97); return m; };
    const back=(down,r)=>{ const m=new T.Mesh(new T.SphereGeometry(r||HR*.995,40,24,Math.PI,Math.PI,.25,down||2.05),hairM); m.scale.set(boy?.98:1,1.04,.98); add(m,hairG,0,0,-.01); return m; };
    const sideburns=()=>{ for(const s of [-1,1]) sph(.03,hairM,hairG,s*.155,.01,.02,.55,1.4,.9); };
    const swingPivot=(par,px,py,pz)=>{ const p=pivot(par,px,py,pz); J.swing.push(p); return p; };
    const st=c.hair;
    if(st==="luno"){ cap(1.2,-.35); back(1.95); sideburns(); /* stachelig hochgestylt: grosse Spitzen oben */
      const spikes=[[0,.2,.07,-.55,.17],[-.05,.19,.06,-.4,.15],[.05,.19,.06,-.4,.15],[-.09,.17,.035,-.2,.13],[.09,.17,.035,-.2,.13],[0,.2,0,-.15,.16],[-.06,.19,-.03,0,.14],[.06,.19,-.03,0,.14],[-.11,.15,-.02,.2,.12],[.11,.15,-.02,.2,.12],[0,.18,-.08,.35,.14],[-.07,.16,-.1,.5,.12],[.07,.16,-.1,.5,.12]];
      J.spikes=[]; spikes.forEach(([px,py,pz,tilt,h],i)=>{ const cn=new T.Mesh(new T.ConeGeometry(.04,h,7),i%3?hairM:hairHi); cn.position.set(px,py*1.05+h*.3,pz); cn.rotation.x=tilt-.15; cn.rotation.z=-px*2.2; hairG.add(cn); J.spikes.push(cn); });
      if(F.band||c.band){ const bd=new T.Mesh(new T.CylinderGeometry(HR,HR,.03,36,1,true),M(c.band||F.band)); add(bd,hairG,0,.07,-.01).scale.set(boy?.99:1,1,.98); bd.rotation.x=-.12; } }
    if(st==="kurz"){ cap(1.35,-.28); back(2.0); sideburns(); for(let i=0;i<6;i++){ const a=(i-2.5)*.2; const t=sph(.05,i%2?hairM:hairHi,hairG,Math.sin(a)*.13,.135-Math.abs(i-2.5)*.006,Math.cos(a)*.115,1,.5,.75); t.rotation.set(.7,0,-.35); } }
    if(st==="undercut"){ const fade=M(new T.Color(hairCol).lerp(new T.Color(skinC),.35).getHex()); const side=back(2.0,HR*.985); side.material=fade; cap(1.0,-.15,fade);
      sph(.12,hairM,hairG,0,.15,-.005,1.05,.62,1.45); const quiff=sph(.075,hairHi,hairG,0,.18,.09,1.2,.75,.9); quiff.rotation.x=-.4; J.spikes=[quiff]; }
    if(st==="kurzlocken"){ cap(1.4,-.25); back(1.95); const N=60; for(let i=0;i<N;i++){ const yv=1-i/(N-1)*1.15, r=Math.sqrt(Math.max(0,1-yv*yv)), th=i*2.399; const d=new T.Vector3(Math.cos(th)*r,yv,Math.sin(th)*r); if(d.z>.62&&d.y<.5) continue; if(d.y<-.12) continue;
        const b=new T.Mesh(new T.SphereGeometry(.03+((i*7)%3)*.004,10,8),i%4?hairM:hairHi); b.position.copy(d.multiplyScalar(HR*1.02)); b.position.y*=1.04; hairG.add(b); } }
    if(st==="capback"){ cap(1.3,-.3); back(1.95); sideburns(); for(let i=0;i<5;i++){ const a=(i-2)*.22; sph(.045,i%2?hairM:hairHi,hairG,Math.sin(a)*.13,.12,Math.cos(a)*.12,1,.55,.7).rotation.x=.6; }
      if(!helmOn&&!crownOn){ const cm=M(c.acc,{roughness:.6}); const dome=new T.Mesh(new T.SphereGeometry(HR*1.04,32,18,0,Math.PI*2,0,1.2),cm); dome.rotation.x=.1; add(dome,hairG,0,.04,-.01).scale.set(1,1.06,1);
        const vis=new T.Mesh(new T.CylinderGeometry(.13,.13,.016,24,1,false,Math.PI/2,Math.PI),cm); vis.scale.set(1,1,1.3); vis.rotation.x=-.15; add(vis,hairG,0,.1,-.14); sph(.017,cm,hairG,0,.215,-.01); } }
    /* Mädchen */
    const fringe=n=>{ for(let i=0;i<n;i++){ const a=(i-(n-1)/2)*.2; const t=sph(.052,i%2?hairM:hairHi,hairG,Math.sin(a)*.135,.125-Math.abs(i-(n-1)/2)*.01,Math.cos(a)*.115,1,.45,.7); t.rotation.set(.75,0,0); } };
    const tieM=M(c.tie||c.acc);
    if(st==="zopf"){ cap(1.45,-.3); back(2.15); fringe(5); for(const s of [-1,1]) sph(.035,hairM,hairG,s*.15,-.03,.03,.6,1.9,.9);
      const tie=new T.Mesh(new T.TorusGeometry(.03,.012,8,14),tieM); tie.position.set(0,.14,-.16); tie.rotation.x=.9; hairG.add(tie);
      const tp=swingPivot(hairG,0,.15,-.175); J.tail=tp; [[.05,0],[.058,-.07],[.056,-.15],[.05,-.23],[.042,-.3],[.032,-.36],[.02,-.4]].forEach(([r,yy],i)=>{ sph(r,i%2?hairM:hairHi,tp,0,yy,-.05-i*.012,1,1.15,1); }); tp.rotation.x=.35; }
    if(st==="zoepfe"){ cap(1.45,-.3); back(2.15); fringe(5);
      for(const s of [-1,1]){ const bp=swingPivot(hairG,s*.15,-.02,-.06); for(let i=0;i<7;i++) sph(.032-i*.0015,i%2?hairM:hairHi,bp,s*(i%2?.008:-.008),-.04-i*.045,-.01,1,1.25,1);
        const t=new T.Mesh(new T.TorusGeometry(.022,.009,8,12),tieM); t.position.set(0,-.36,-.01); t.rotation.x=Math.PI/2; bp.add(t); sph(.02,hairM,bp,0,-.39,-.01,1,1.4,1); bp.rotation.z=s*.12; } }
    if(st==="locken"){ cap(1.5,-.25); back(2.2,HR*1.02); const N=90; for(let i=0;i<N;i++){ const yv=1-i/(N-1)*1.7, r=Math.sqrt(Math.max(0,1-Math.min(1,yv*yv))), th=i*2.399; const d=new T.Vector3(Math.cos(th)*r,Math.max(-.65,yv),Math.sin(th)*r); if(d.z>.45&&d.y<.55) continue;
        const b=new T.Mesh(new T.SphereGeometry(.04+((i*7)%3)*.006,10,8),i%4?hairM:hairHi); b.position.copy(d.multiplyScalar(HR*1.08)); if(b.position.y<-.05){ b.position.y=-.05+(b.position.y+.05)*1.9; b.position.z-=.02; } hairG.add(b); }
      const bk=swingPivot(hairG,0,-.06,-.12); for(let i=0;i<8;i++) sph(.05,i%2?hairM:hairHi,bk,(i%4-1.5)*.06,-.06-Math.floor(i/4)*.08,0); }
    if(st==="dutt"){ cap(1.5,-.3); back(2.1); fringe(4); for(const s of [-1,1]) sph(.028,hairM,hairG,s*.155,-.02,.035,.6,1.8,.9);
      const bun=swingPivot(hairG,0,.2,-.04); sph(.07,hairM,bun,0,.03,0,1,.9,1); sph(.045,hairHi,bun,.02,.06,.03,1,.7,1); const t=new T.Mesh(new T.TorusGeometry(.06,.012,8,16),tieM); t.rotation.x=Math.PI/2; bun.add(t); }
    if(st==="haarband"){ cap(1.5,-.3); back(2.2,HR*1.02); fringe(5);
      const cur=swingPivot(hairG,0,0,-.01); const cg=new T.LatheGeometry([[.17,.0],[.185,-.08],[.19,-.18],[.18,-.27],[.165,-.32]].map(([r,y])=>new T.Vector2(r,y)),32,Math.PI*.55,Math.PI*.9); const cm=new T.Mesh(cg,hairM); cm.castShadow=true; cur.add(cm); cm.rotation.y=Math.PI*.5;
      for(const s of [-1,1]) sph(.035,hairM,hairG,s*.16,-.1,.02,.55,2.4,.8);
      const bd=new T.Mesh(new T.TorusGeometry(HR*1.02,.014,8,40,Math.PI*1.1),tieM); bd.rotation.set(-1.25,0,-Math.PI*.05); bd.position.set(0,.06,0); hairG.add(bd); }
    /* Hut / Helm / Krone */
    if(c.kind==="forscher"&&c.g==="m"&&!helmOn&&!crownOn){ const hm=M(0xd9c48c,{roughness:.8}); const crown=new T.Mesh(new T.SphereGeometry(.19,30,16,0,Math.PI*2,0,1.3),hm); add(crown,hairG,0,.08,0); const brim=new T.Mesh(new T.CylinderGeometry(.29,.29,.016,32),hm); add(brim,hairG,0,.1,0); const band=new T.Mesh(new T.CylinderGeometry(.188,.19,.03,30,1,true),M(0x6e5a3a)); add(band,hairG,0,.12,0); }
    if(c.kind==="ninja"&&c.g==="b"){ const bd=new T.Mesh(new T.CylinderGeometry(HR*.99,HR*.99,.035,32,1,true),accM); add(bd,hairG,0,.075,-.01).rotation.x=-.1; for(const s of [-1,1]){ const tl=new T.Mesh(new T.BoxGeometry(.03,.13,.01),accM); tl.position.set(s*.03,.03,-.19); tl.rotation.set(.4,0,s*.35); hairG.add(tl); } }
    if(helmOn){ const hk=c.kind==="anzug"?"glas":c.kind==="ritter"?"ritter":"sport";
      if(hk==="glas"){ const gl=new T.Mesh(new T.SphereGeometry(.27,32,24),new T.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:.26,roughness:.05,metalness:.2,depthWrite:false})); add(gl,head,0,0,.01).castShadow=false;
        const ring=new T.Mesh(new T.TorusGeometry(.17,.03,10,28),M(0xdfe3ee)); ring.rotation.x=Math.PI/2; add(ring,head,0,-.23,0); }
      else { hairG.visible=false; const hm=M(hk==="ritter"?0xc9ced8:c.shirt,{metalness:hk==="ritter"?.75:.15,roughness:.28}); const dm=new T.Mesh(new T.SphereGeometry(.215,36,24,0,Math.PI*2,0,2.05),hm); dm.scale.set(1,1.1,1); add(dm,head,0,0,-.008);
        const vs=new T.Mesh(new T.SphereGeometry(.219,32,16,-Math.PI*.3,Math.PI*.6,1.15,.5),hk==="ritter"?M(0x2a2f3a,{metalness:.6}):new T.MeshStandardMaterial({color:0x1b2440,roughness:.05,metalness:.5,transparent:true,opacity:.55})); vs.geometry.rotateY(Math.PI/2); vs.scale.set(1,1.1,1); add(vs,head,0,0,0).castShadow=false;
        const stp=new T.Mesh(new T.TorusGeometry(.218,.016,8,30,Math.PI),M(c.acc)); stp.rotation.y=Math.PI/2; stp.scale.set(1,1.1,1); add(stp,head,0,0,0); } }
    if(crownOn){ const km=M(0xffd36e,{metalness:.8,roughness:.25,emissive:new T.Color(0x553300),emissiveIntensity:.2}); const ring=new T.Mesh(new T.CylinderGeometry(.13,.12,.06,8,1,true),km); add(ring,head,0,.215,-.01);
      for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const spk=new T.Mesh(new T.ConeGeometry(.02,.06,5),km); spk.position.set(Math.sin(a)*.125,.27,Math.cos(a)*.12-.01); head.add(spk); } }
    if(c.on&&c.on.brille){ const bm=M(0x1d1d2b,{roughness:.2}); for(const s of [-1,1]){ const lens=new T.Mesh(new T.CircleGeometry(.042,5),new T.MeshStandardMaterial({color:0x6a3cff,roughness:.05,metalness:.4,emissive:new T.Color(0x3a1c9f),emissiveIntensity:.3})); lens.rotation.z=Math.PI/2; lens.position.set(s*EX,.012,.185); head.add(lens);
        const fr=new T.Mesh(new T.TorusGeometry(.042,.006,6,5),bm); fr.rotation.z=Math.PI/2; fr.position.copy(lens.position); head.add(fr); } const br=new T.Mesh(new T.BoxGeometry(.04,.008,.008),bm); add(br,head,0,.02,.188); }
    if(c.cape||(c.on&&c.on.umhang)){ const cg=pivot(body,0,1.47,-.12); J.cape=cg; const capeM=M(c.kind==="ritter"?0x8e1b3a:c.acc,{side:T.DoubleSide,roughness:.75});
      const geo=new T.PlaneGeometry(.46,.86,6,8); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const yy=p.getY(i), xx=p.getX(i); p.setX(i,xx*(1+(-yy+.43)*.5)); p.setZ(i,-Math.abs(xx)*.18*(.6-yy)); } geo.computeVertexNormals(); geo.translate(0,-.43,0);
      const cm=new T.Mesh(geo,capeM); cm.castShadow=true; cg.add(cm); cg.rotation.x=.12; }
    const anchor=new T.Vector3(SHX-.005,1.585,-.015);
    const fig={g,pv,J,cfg:c,anchor,t:Math.random()*10,blink:2+Math.random()*3,bl:0,cheerT:0};
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; } });
    return fig; }

  function cheer(f){ if(f) f.cheerT=1.4; }
  function tick(f,dt,o){ if(!f||!f.J) return; o=o||{}; const J=f.J; f.t+=dt;
    const hl=J.hipL.rotation.x, hr=J.hipR.rotation.x, move=Math.max(Math.abs(hl),Math.abs(hr));
    const kneeFor=h=>Math.max(0,h)*1.35+move*.25+(o.air?.6:0);
    J.kneeL.rotation.x+=(kneeFor(hl)-J.kneeL.rotation.x)*Math.min(1,dt*18); J.kneeR.rotation.x+=(kneeFor(hr)-J.kneeR.rotation.x)*Math.min(1,dt*18);
    J.footL.rotation.x=-J.kneeL.rotation.x*.35-hl*.2; J.footR.rotation.x=-J.kneeR.rotation.x*.35-hr*.2;
    const al=J.shL.rotation.x, ar=J.shR.rotation.x;
    const elFor=a=>-.3-Math.max(0,-a)*.7-move*.3; J.elL.rotation.x+=(elFor(al)-J.elL.rotation.x)*Math.min(1,dt*14); if(ar>-1.4) J.elR.rotation.x+=(elFor(ar)-J.elR.rotation.x)*Math.min(1,dt*14); else J.elR.rotation.x+=(-.1-J.elR.rotation.x)*Math.min(1,dt*14);
    J.body.position.y=(J.bodyY||0)+(move>.1?Math.abs(hl)*.018:Math.sin(f.t*2.2)*.004)-(o.air?.01:0);
    J.body.rotation.y=-hl*.18*(move>.1?1:0); J.body.rotation.x=move>.1?.08:0; J.head.rotation.y=hl*.12; J.head.rotation.z=Math.sin(f.t*1.3)*.02;
    if(J.cape) J.cape.rotation.x=.12+move*.5+Math.sin(f.t*6)*.04*(move>.1?1:.3);
    /* Haare wippen */
    const bob=Math.sin(f.t*(move>.1?12:2))*(move>.1?.22:.04); for(const p of J.swing){ p.rotation.x=(p===J.tail?.35:0)+bob+(o.air?.3:0); }
    if(J.spikes){ const k=1+Math.abs(Math.sin(f.t*12))*.05*(move>.1?1:0); for(const s of J.spikes) s.scale.y=k; }
    /* Torjubel */
    if(f.cheerT>0){ f.cheerT-=dt; const k=Math.max(0,Math.min(1,f.cheerT*3,(1.4-f.cheerT)*6)); J.shL.rotation.z=-2.7*k-.1*(1-k); J.shR.rotation.z=2.7*k+.1*(1-k); J.shL.rotation.x*=1-k; J.shR.rotation.x*=1-k; J.root.position.y=Math.abs(Math.sin(f.cheerT*7))*.12*k; }
    else { J.shL.rotation.z+=(-.1-J.shL.rotation.z)*Math.min(1,dt*8); J.shR.rotation.z+=(.1-J.shR.rotation.z)*Math.min(1,dt*8); }
    /* Hinsetzen (müde / Snack-Pause) und Stolpern (sofort weiter) */
    if(o.sit){ J.root.position.y+=(-.46-J.root.position.y)*Math.min(1,dt*6); J.hipL.rotation.x=J.hipR.rotation.x=-1.45; J.kneeL.rotation.x=J.kneeR.rotation.x=1.45; J.footL.rotation.x=J.footR.rotation.x=0; J.body.rotation.x=-.08; J.shL.rotation.x=J.shR.rotation.x=-.35; J.head.rotation.x=.12; }
    else { if(!(f.cheerT>0)) J.root.position.y*=Math.max(0,1-dt*8); J.head.rotation.x=0; }
    if(o.stumble>0){ const k=Math.sin(Math.min(1,o.stumble/.9)*Math.PI); J.body.rotation.x=.45*k; J.shL.rotation.x=-1.3*k; J.shR.rotation.x=-1.3*k; J.head.rotation.x=-.2*k; }
    /* Blinzeln */
    f.blink-=dt; if(f.blink<=0){ f.bl=.14; f.blink=2.5+Math.random()*3.5; } if(f.bl>0) f.bl-=dt; const closed=f.bl>0?Math.sin(f.bl/.14*Math.PI):0;
    for(const e of J.eyes){ e.userData.lid.rotation.x=e.userData.open+closed*2.1; }
    /* Mund: sprechen bzw. jubeln */
    const tk=!!o.talk, open=f.cheerT>0||(tk&&Math.sin(f.t*18)>-.2); J.mouthOpen.visible=open; J.smile.visible=!open; J.mouthOpen.scale.y=open&&tk?.7+Math.abs(Math.sin(f.t*14))*.5:1;
    /* Winken und Tanzen (seit 1.0.4; seit 1.0.5 für jede Figur – sie bewegen dieselben Gelenke wie Laufen und Jubeln) */
    if(f.waveT>0){ f.waveT-=dt; const k=Math.max(0,Math.min(1,f.waveT*4,(f.waveD-f.waveT)*5)); J.shR.rotation.z=(2.55+Math.sin(f.t*11)*.28)*k+.1*(1-k); J.shR.rotation.x*=1-k; J.elR.rotation.x=-.25-.5*k; J.head.rotation.z=.12*k; }
    if(f.danceT>0){ f.danceT-=dt; const k=Math.max(0,Math.min(1,f.danceT*3,(f.danceD-f.danceT)*4)), s=Math.sin(f.t*9); J.root.position.y=Math.abs(s)*.1*k; J.body.rotation.y=s*.35*k; J.shL.rotation.z=(-1.4-s*.9)*k-.1*(1-k); J.shR.rotation.z=(1.4-s*.9)*k+.1*(1-k); J.shL.rotation.x*=1-k; J.shR.rotation.x*=1-k; J.hipL.rotation.x=Math.max(0,s)*-.5*k; J.hipR.rotation.x=Math.max(0,-s)*-.5*k; J.head.rotation.z=s*.15*k; }
    if(f.neu&&window.Figur3D) Figur3D.tick(f,dt,o); }

  /* Speichern pro Kinderprofil (gleicher Speicher wie der Spielstand → wird mit dem Elternkonto synchronisiert) */
  const KEY=()=>"rg.figur"+((window.__myna&&window.__myna.PK)?window.__myna.PK():"");
  const st=()=>window.__myna&&window.__myna.store;
  function has(){ try{ return !!(st()?st().get(KEY(),null):localStorage.getItem("luno."+KEY())); }catch(e){ return false; } }
  function load(){ try{ const v=st()?st().get(KEY(),null):JSON.parse(localStorage.getItem("luno."+KEY())||"null"); const r=Object.assign({},DEF,v||{},{owned:Object.assign({},(v&&v.owned)||{}),on:Object.assign({},(v&&v.on)||{})}); if(ALIAS[r.fig]) r.fig=ALIAS[r.fig]; return r; }catch(e){ return Object.assign({},DEF); } }
  function save(c){ const k={}; for(const n of ["fig","skin","hair","hc","shirt","pants","shoes","cap","nr","name","owned","on","eye"]) if(c[n]!==undefined) k[n]=c[n]; try{ if(st()) st().set(KEY(),k); else localStorage.setItem("luno."+KEY(),JSON.stringify(k)); }catch(e){} window.dispatchEvent(new CustomEvent("myna-figur",{detail:k})); return k; }
  const TKEY=()=>"rg.taler"+((window.__myna&&window.__myna.PK)?window.__myna.PK():"");
  const taler=()=>st()?(+st().get(TKEY(),0)||0):0, spend=n=>{ const t=taler(); if(t<n) return false; st().set(TKEY(),t-n); return true; };

  /* Bild der Figur (Startbildschirm, Auswahl, Store-Bilder) */
  let R=null; const cache={};
  function snapshot(cfg,w,h,opt){ const T=window.THREE; if(!T) return null; opt=opt||{}; const id=JSON.stringify([cfg,w,h,opt]); if(cache[id]) return cache[id];
    try{ if(!R){ R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); } R.setPixelRatio(1); R.setSize(w,h);
      const sc=new T.Scene(); const cam=new T.PerspectiveCamera(opt.fov||24,w/h,.1,50); const fig=build(T,cfg); sc.add(fig.g);
      if(opt.myna!==false) myna(T,fig.g,fig.anchor);
      sc.add(new T.HemisphereLight(0xffffff,0x8a7aa0,.75)); const d=new T.DirectionalLight(0xffffff,.85); d.position.set(2,4,5); sc.add(d); const r2=new T.DirectionalLight(0xbfd8ff,.35); r2.position.set(-3,2,-2); sc.add(r2);
      fig.g.rotation.y=opt.ry!=null?opt.ry:-.35;
      if(opt.pose==="wave"){ fig.J.shL.rotation.z=-2.5; fig.J.elL.rotation.z=-.5; fig.J.shR.rotation.x=.15; }
      if(opt.pose==="cheer"){ fig.J.shL.rotation.z=-2.7; fig.J.shR.rotation.z=2.7; fig.J.mouthOpen.visible=true; fig.J.smile.visible=false; }
      if(opt.pose==="kick"){ fig.J.hipR.rotation.x=-.9; fig.J.kneeR.rotation.x=.3; fig.J.hipL.rotation.x=.15; fig.J.shL.rotation.x=-.6; fig.J.shR.rotation.x=.5; }
      if(opt.ball){ const bm=new T.Mesh(new T.SphereGeometry(.13,24,16),new T.MeshStandardMaterial({map:ballTex(T),roughness:.4})); bm.position.set(-.26,.13,.3); sc.add(bm); }
      const top=opt.head?2.0:2.12, bot=opt.head?1.32:-.05; cam.position.set(0,(top+bot)/2,(top-bot)/2/Math.tan(cam.fov*Math.PI/360)*1.08); cam.lookAt(0,(top+bot)/2,0);
      R.render(sc,cam); const url=R.domElement.toDataURL("image/png"); cache[id]=url; sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); return url; }catch(e){ console.warn("Figur.snapshot",e); return null; } }
  function ballTex(T){ const cv=document.createElement("canvas"); cv.width=256; cv.height=128; const x=cv.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,256,128); x.fillStyle="#1d1d2b";
    for(const [px,py] of [[40,64],[128,30],[128,100],[216,64],[84,10],[172,10],[84,118],[172,118]]){ x.beginPath(); for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; x.lineTo(px+Math.cos(a)*16,py+Math.sin(a)*14); } x.fill(); } return new T.CanvasTexture(cv); }
  function myna(T,par,anc){ const g=new T.Group(); g.position.copy(anc); par.add(g); const B=new T.MeshStandardMaterial({color:0x1f2340,roughness:.25,metalness:.25});
    const b=new T.Mesh(new T.SphereGeometry(.085,18,14),B); b.scale.set(.9,.95,1.25); g.add(b); const h=new T.Mesh(new T.SphereGeometry(.06,16,12),B); h.position.set(0,.085,.05); g.add(h);
    const be=new T.Mesh(new T.ConeGeometry(.022,.07,10),new T.MeshStandardMaterial({color:0xfb8500,roughness:.4})); be.rotation.x=Math.PI/2; be.position.set(0,.08,.12); g.add(be);
    for(const s of [-1,1]){ const y=new T.Mesh(new T.SphereGeometry(.021,10,8),new T.MeshStandardMaterial({color:0xffb703})); y.scale.set(.6,1,1); y.position.set(s*.043,.085,.035); g.add(y);
      const e=new T.Mesh(new T.SphereGeometry(.011,8,6),new T.MeshBasicMaterial({color:0xffffff})); e.position.set(s*.034,.105,.085); g.add(e); }
    const tl=new T.Mesh(new T.ConeGeometry(.043,.13,8),B); tl.rotation.x=-2.2; tl.position.set(0,-.025,-.13); g.add(tl); g.rotation.y=.3; return g; }

  const wave=(f,sec)=>{ if(f){ f.waveD=f.waveT=sec||2.2; } }, dance=(f,sec)=>{ if(f){ f.danceD=f.danceT=sec||2.4; } };
  window.Figur={build,tick,cheer,wave,dance,load,save,has,snapshot,full,taler,spend,FIGS,LIST,EXTRAS,SKINS,HAIRS_B,HAIRS_M,HAIRS:HAIRS_B.concat(HAIRS_M),HAIRC,DEF,ALIAS};
})();
