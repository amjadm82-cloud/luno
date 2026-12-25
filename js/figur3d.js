/* MynaLingua 1.0.4 – Figuren und Hund mit echtem Skelett (freie CC0-Modelle, siehe LIZENZEN.md)
   • Figur: Kenney «Animated Characters» (ein Netz, 24 Knochen). Kleidung, Haare, Gesicht und Motive malt das Spiel selbst auf die Textur
     (fröhlich: Stern, Rakete, Herz, Rückennummer – nichts Gruseliges). So bleiben «Meine Figur», Hautfarbe, Frisur-Farbe und Extras erhalten.
   • Steuerung: Das Spiel bewegt wie bisher die Gelenke J.hipL, J.kneeL, J.shL, J.elL, J.body, J.head … (unsichtbare Steuer-Gelenke).
     Vor jedem Bild werden sie auf die Knochen übertragen (Figur3D.sync) – alle bisherigen Bewegungen laufen weiter, nur weich und ohne Lücken.
   • Hund: Shiba «Dogue» (Spline) mit eigenem Skelett: Beine mit Knie, Kopf, Ohren, Schwanz.
   API: Figur3D.ok() · Figur3D.build(THREE,cfgVoll) → {g,pv,J,cfg,anchor,…} · Figur3D.tick(fig,dt,o) · Figur3D.wave(fig) · Figur3D.dance(fig)
        Hund3D.build(THREE) → {g,update(dt,tempo),freu(),sitz(an)} */
(function(){
  const MOD=()=>window.MYNA_MODELLE||null;
  const dec=(s,Type)=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return Type===Uint8Array?u:new Type(u.buffer); };
  const GEO={}, RAW={};
  function raw(key){ if(RAW[key]) return RAW[key]; const m=MOD()[key], n=m.n, q=dec(m.pos,Int16Array), P=new Float32Array(n*3);
    for(let i=0;i<n*3;i++){ const k=i%3; P[i]=(q[i]+32768)/65535*(m.max[k]-m.min[k])+m.min[k]; }
    const r={m,n,P,idx:dec(m.idx,Uint16Array)}; if(m.uv){ const u=dec(m.uv,Uint16Array); r.uv=new Float32Array(n*2); for(let i=0;i<n*2;i++) r.uv[i]=u[i]/65535; } return (RAW[key]=r); }
  function geometry(T,key){ if(GEO[key]) return GEO[key]; const r=raw(key), m=r.m, n=r.n, g=new T.BufferGeometry();
    g.setAttribute("position",new T.BufferAttribute(r.P,3)); g.setAttribute("normal",new T.BufferAttribute(dec(m.nor,Int8Array),3,true));
    if(r.uv) g.setAttribute("uv",new T.BufferAttribute(r.uv,2)); if(m.col) g.setAttribute("color",new T.BufferAttribute(dec(m.col,Uint8Array),3,true));
    const ji=dec(m.ji,Uint8Array), jw=dec(m.jw,Uint8Array), W=new Float32Array(n*4); for(let i=0;i<n*4;i++) W[i]=jw[i]/255;
    g.setAttribute("skinIndex",new T.BufferAttribute(Uint16Array.from(ji),4)); g.setAttribute("skinWeight",new T.BufferAttribute(W,4));
    g.setIndex(new T.BufferAttribute(r.idx,1)); g.boundingSphere=new T.Sphere(new T.Vector3(0,1.2,0),3.2); g.userData.keep=true; return (GEO[key]=g); }
  function skelett(T,key){ const m=MOD()[key]; const bones=m.bones.map(b=>{ const o=new T.Bone(); o.name=b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.r); o.scale.fromArray(b.s); return o; });
    m.bones.forEach((b,i)=>{ if(b.p>=0) bones[b.p].add(bones[i]); }); const by={}; bones.forEach(b=>by[b.name]=b);
    let inv=null; if(m.ibm){ const a=dec(m.ibm,Float32Array); inv=bones.map((_,i)=>new T.Matrix4().fromArray(a,i*16)); }
    return {bones,by,inv,root:bones[0]}; }
  /* Netz + Skelett in einer Halterung (Halterung = Massstab der Figur) */
  function haut(T,key,mat){ const sk=skelett(T,key), holder=new T.Group(), mesh=new T.SkinnedMesh(geometry(T,key),mat); holder.add(sk.root); holder.add(mesh); holder.updateMatrixWorld(true);
    mesh.bind(sk.inv?new T.Skeleton(sk.bones,sk.inv):new T.Skeleton(sk.bones),new T.Matrix4()); mesh.frustumCulled=false; mesh.castShadow=true; mesh.receiveShadow=false; return {holder,mesh,sk}; }

  /* ================= Textur der Figur: alles selbst gemalt ================= */
  const hex=n=>"#"+((n>>>0)&0xffffff).toString(16).padStart(6,"0");
  const mix=(a,b,t)=>{ const pa=parseInt(a.slice(1),16), pb=parseInt(b.slice(1),16); const ch=s=>Math.round(((pa>>s)&255)*(1-t)+((pb>>s)&255)*t); return "#"+((ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).padStart(6,"0"); };
  const TEX={}, TEXK=[];
  function stern(x,cx,cy,r,col,n){ x.fillStyle=col; x.beginPath(); for(let i=0;i<(n||5)*2;i++){ const a=i/(n||5)*Math.PI-Math.PI/2, rr=i%2?r*.45:r; x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } x.closePath(); x.fill(); }
  function herz(x,cx,cy,r,col){ x.fillStyle=col; x.beginPath(); x.moveTo(cx,cy+r*.9); x.bezierCurveTo(cx-r*1.5,cy-r*.1,cx-r*.75,cy-r*1.15,cx,cy-r*.35); x.bezierCurveTo(cx+r*.75,cy-r*1.15,cx+r*1.5,cy-r*.1,cx,cy+r*.9); x.fill(); }
  function rakete(x,cx,cy,r){ x.save(); x.translate(cx,cy); x.rotate(.5); x.fillStyle="#ff8a4c"; x.beginPath(); x.moveTo(-r*.3,r*.6); x.lineTo(0,r*1.25); x.lineTo(r*.3,r*.6); x.fill();
    x.fillStyle="#e63946"; for(const s of [-1,1]){ x.beginPath(); x.moveTo(s*r*.32,r*.15); x.lineTo(s*r*.75,r*.75); x.lineTo(s*r*.32,r*.6); x.fill(); }
    x.fillStyle="#f5f7ff"; x.beginPath(); x.moveTo(0,-r); x.bezierCurveTo(r*.55,-r*.45,r*.42,r*.3,r*.34,r*.65); x.lineTo(-r*.34,r*.65); x.bezierCurveTo(-r*.42,r*.3,-r*.55,-r*.45,0,-r); x.fill();
    x.fillStyle="#e63946"; x.beginPath(); x.moveTo(0,-r); x.bezierCurveTo(r*.3,-r*.72,r*.36,-r*.52,r*.4,-r*.4); x.lineTo(-r*.4,-r*.4); x.bezierCurveTo(-r*.36,-r*.52,-r*.3,-r*.72,0,-r); x.fill();
    x.fillStyle="#4cc9f0"; x.beginPath(); x.arc(0,-r*.02,r*.2,0,7); x.fill(); x.restore(); }
  function textur(T,c,S){ const keyStr=[c.fig,c.skin,c.hair,c.hc,c.shirt,c.pants,c.shoes,c.acc,c.nr,c.eye,c.cap?1:0,c.on&&c.on.schuhe?1:0,c.on&&c.on.brille?1:0,S].join("|"); if(TEX[keyStr]) return TEX[keyStr];
    const F=window.Figur, cv=document.createElement("canvas"); cv.width=cv.height=S; const x=cv.getContext("2d"), k=S;
    const R=(u0,v0,u1,v1,col)=>{ x.fillStyle=col; x.fillRect(u0*k,v0*k,(u1-u0)*k,(v1-v0)*k); };
    const skin=mix(hex(F.SKINS[c.skin]!=null?F.SKINS[c.skin]:F.SKINS[1]),"#e39a6e",.2), skinD=mix(skin,"#7a3a20",.22), hair=hex(F.HAIRC[c.hc]!=null?F.HAIRC[c.hc]:F.HAIRC[1]), hairHi=mix(hair,"#ffffff",.16);
    const shirt=hex(c.shirt), shirtD=mix(shirt,"#000000",.16), pants=hex(c.pants), pantsD=mix(pants,"#000000",.18), shoes=c.on&&c.on.schuhe?"#39f2ff":hex(c.shoes), acc=hex(c.acc), boy=c.g==="b", kind=c.kind;
    R(0,0,1,1,skin);
    /* ---------- Kleidung: Oberteil (Kreuz: Rücken oben, Ärmel seitlich, Brust unten) ---------- */
    R(0,.445,.615,1,shirt);
    const longSl=c.sleeve==="lang";
    if(!longSl){ R(0,.63,.168,.82,skin); R(.458,.63,.615,.82,skin); R(.16,.63,.172,.82,shirtD); R(.454,.63,.466,.82,shirtD); }  /* kurze Ärmel: Unterarme frei, Saum */
    else { R(0,.63,.05,.82,c.gloves?hex(c.gloves):skin); R(.577,.63,.615,.82,c.gloves?hex(c.gloves):skin); R(.05,.63,.062,.82,acc); R(.565,.63,.577,.82,acc); }
    const brust=[.313,.875], ruecken=[.313,.575];
    x.fillStyle=mix(shirt,"#000000",.07); x.fillRect(.2*k,.93*k,.23*k,.07*k);   /* Saum unten */
    /* Kragen um das Halsloch */
    x.strokeStyle=kind==="trikot"||kind==="overall"?acc:shirtD; x.lineWidth=.012*k; x.beginPath(); x.arc(.313*k,.737*k,.036*k,0,7); x.stroke(); x.fillStyle=skin; x.beginPath(); x.arc(.313*k,.737*k,.03*k,0,7); x.fill();
    const zahl=(cx,cy,gr,col,rot)=>{ x.save(); x.translate(cx*k,cy*k); if(rot) x.rotate(Math.PI); x.fillStyle=col; x.font="900 "+Math.round(gr*k)+"px Nunito, Arial Black, Arial, sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(String(c.nr!=null?c.nr:10),0,0); x.restore(); };
    if(kind==="trikot"){ R(.2,.845,.43,.872,acc); R(.2,.555,.43,.582,acc); zahl(brust[0],.912,.058,"#ffffff"); zahl(ruecken[0],.515,.075,"#ffffff",true); stern(x,(brust[0]-.038)*k,.812*k,.016*k,"#ffffff"); }
    else if(kind==="overall"){ R(.296,.76,.33,1,acc); R(.296,.445,.33,.7,acc); x.fillStyle="#ffffff"; x.beginPath(); x.arc((brust[0]+.047)*k,.845*k,.026*k,0,7); x.fill(); zahl(brust[0]+.047,.847,.034,"#1d1d2b"); zahl(ruecken[0],.52,.07,"#ffffff",true); R(.2,.955,.43,.975,"#1d1d2b"); }
    else if(kind==="anzug"){ R(.2,.8,.43,.815,acc); R(.2,.6,.43,.615,acc); rakete(x,(brust[0]+.04)*k,.86*k,.03*k); R(.265,.95,.36,.975,mix(shirt,"#8a93a8",.6)); x.fillStyle=acc; x.fillRect(.296*k,.953*k,.034*k,.019*k); }
    else if(kind==="forscher"){ if(boy) stern(x,brust[0]*k,.875*k,.045*k,"#ffd23f"); else herz(x,brust[0]*k,.875*k,.04*k,"#ff5fa2"); R(.255,.8,.275,.94,shirtD); R(.352,.8,.372,.94,shirtD); }
    else if(kind==="ninja"){ R(.2,.925,.43,.955,acc); R(.2,.47,.43,.5,acc); x.strokeStyle=mix(shirt,"#ffffff",.14); x.lineWidth=.008*k; x.beginPath(); x.moveTo(.255*k,.77*k); x.lineTo(.34*k,.93*k); x.moveTo(.372*k,.77*k); x.lineTo(.29*k,.93*k); x.stroke(); }
    else if(kind==="ritter"){ R(.2,.925,.43,.955,"#6b4a2b"); x.fillStyle="#ffd36e"; x.fillRect(.3*k,.925*k,.026*k,.03*k); stern(x,brust[0]*k,.85*k,.042*k,"#ffd36e"); R(.2,.76,.43,.775,acc); }
    /* ---------- Hose / Beine (vorn u .62–.80, hinten u .80–.99) ---------- */
    R(.6,.745,1,1,skin); const longLegs=c.legs==="lang";
    R(.6,.745,1,longLegs?1:.9,pants); if(!longLegs){ R(.6,.888,1,.9,pantsD); const so=c.socks==="lang"?.925:.955; R(.6,so,1,1,"#ffffff"); if(kind==="trikot") R(.6,so,1,so+.012,acc); }
    else { R(.6,.975,1,1,kind==="anzug"?acc:pantsD); if(kind==="overall"){ for(const u of [.66,.757,.845,.946]) R(u-.006,.745,u+.006,1,acc); } if(kind==="ritter"){ R(.6,.9,1,.93,"#8b93a3"); } }
    /* ---------- Schuhe (2 Felder) und Sohlen ---------- */
    R(.615,0,1,.128,mix(shoes,"#000000",.45)); for(const v0 of [.128,.305]){ R(.615,v0,.805,v0+.18,shoes); x.fillStyle="#ffffff"; x.beginPath(); x.ellipse(.708*k,(v0+.142)*k,.035*k,.03*k,0,0,7); x.fill();
      x.strokeStyle="#ffffff"; x.lineWidth=.006*k; for(let i=0;i<3;i++){ x.beginPath(); x.moveTo(.69*k,(v0+.07+i*.016)*k); x.lineTo(.726*k,(v0+.07+i*.016)*k); x.stroke(); } x.fillStyle=mix(shoes,"#ffffff",.5); x.fillRect(.615*k,v0*k,.19*k,.014*k); }
    /* ---------- Hände ---------- */
    const hand=c.gloves?hex(c.gloves):skin; R(.805,.128,1,.5,hand); R(.72,.5,1,.745,hand);
    /* ---------- Kopf: Haut, Haare, Gesicht (Gesicht in der Mitte u≈.315) ---------- */
    R(0,0,.615,.445,skin);
    const fx=.3145, lang=!boy&&/zopf|zoepfe|locken|haarband|dutt/.test(c.hair), hb=boy?(c.hair==="undercut"?.2:.3):(c.hair==="dutt"||c.hair==="zopf"?.33:.43);
    x.fillStyle=hair; x.beginPath(); x.moveTo(0,0); x.lineTo(.615*k,0); x.lineTo(.615*k,hb*k); x.lineTo(.485*k,hb*k);
    x.bezierCurveTo(.47*k,(hb-.03)*k,.455*k,.27*k,.447*k,.205*k);               /* hinter dem Ohr hoch zur Schläfe */
    const st=c.hair, fr=[]; const N=14; for(let i=0;i<=N;i++){ const t=i/N, u=.447-(.447-.182)*t; let v=.168;   /* Stirnfransen von rechts nach links */
      if(st==="luno") v=.15+(i%2?.034:0)+Math.abs(t-.5)*.03; else if(st==="kurz") v=.158+Math.abs(t-.5)*.05; else if(st==="undercut") v=.14+t*.045; else if(st==="kurzlocken"||st==="locken") v=.165+Math.abs(Math.sin(t*Math.PI*5))*.022; else if(st==="capback") v=.15+Math.abs(t-.5)*.04;
      else if(st==="zopf"||st==="dutt") v=.15+Math.pow(Math.abs(t-.5)*2,2)*.05; else if(st==="zoepfe") v=.172-Math.abs(t-.5)*.05+(Math.abs(t-.5)<.06?-.03:0); else if(st==="haarband") v=.2-Math.sin(t*Math.PI)*.045; fr.push([u,v]); }
    for(const [u,v] of fr) x.lineTo(u*k,v*k);
    x.bezierCurveTo(.175*k,.27*k,.16*k,(hb-.03)*k,.145*k,hb*k); x.lineTo(0,hb*k); x.closePath(); x.fill();
    x.strokeStyle=hairHi; x.lineWidth=.006*k; x.globalAlpha=.6; for(let i=0;i<7;i++){ const u=.03+i*.095; x.beginPath(); x.moveTo(u*k,.03*k); x.quadraticCurveTo((u+.02)*k,.08*k,(u+.006)*k,.135*k); x.stroke(); } x.globalAlpha=1;
    if(c.band||st==="haarband"){ x.fillStyle=hex(c.band||c.tie||c.acc); x.fillRect(0,.098*k,.615*k,.026*k); }
    if(kind==="ninja"){ x.fillStyle=acc; x.fillRect(0,.108*k,.615*k,.03*k); }
    if(c.cap){ x.fillStyle=hex(c.acc); x.fillRect(0,0,.615*k,.125*k); }
    /* Ohren */
    for(const s of [-1,1]){ const ex=fx+s*.128; if(lang&&hb>.4) continue; x.fillStyle=skin; x.beginPath(); x.ellipse(ex*k,.232*k,.014*k,.022*k,0,0,7); x.fill(); x.strokeStyle=skinD; x.lineWidth=.004*k; x.beginPath(); x.arc(ex*k,.232*k,.009*k,s>0?-1.2:1.9,s>0?1.2:4.4); x.stroke(); }
    /* Gesicht: grosse freundliche Augen, Lächeln, rote Wangen */
    const ey=.218, ex0=.034, er=boy?.0125:.0138, iris=["#5a3418","#2d6da8","#3b7a3b","#2a1a10"][c.eye!=null?c.eye:0]||"#5a3418";
    for(const s of [-1,1]){ const cx=(fx+s*ex0)*k, cy=ey*k; x.fillStyle="#ffffff"; x.beginPath(); x.ellipse(cx,cy,er*k,er*1.15*k,0,0,7); x.fill();
      x.fillStyle=iris; x.beginPath(); x.arc(cx,cy+er*.12*k,er*.72*k,0,7); x.fill(); x.fillStyle="#18100c"; x.beginPath(); x.arc(cx,cy+er*.12*k,er*.4*k,0,7); x.fill();
      x.fillStyle="#ffffff"; x.beginPath(); x.arc(cx+er*.28*k,cy-er*.25*k,er*.22*k,0,7); x.fill();
      x.strokeStyle=mix(hair,"#1a0f08",.35); x.lineWidth=.0045*k; x.lineCap="round"; x.beginPath(); x.arc(cx,cy,er*1.08*k,Math.PI*1.12,Math.PI*1.88); x.stroke();   /* Lidstrich */
      if(!boy){ x.lineWidth=.003*k; for(const a of [1.05,1.2]){ x.beginPath(); x.moveTo(cx+s*Math.cos(Math.PI*(a-1))*er*1.05*k,cy-Math.sin(Math.PI*(a-1))*er*1.2*k-er*.3*k); x.lineTo(cx+s*er*1.5*k,cy-er*(a-.2)*k); x.stroke(); } }
      x.strokeStyle=mix(hair,"#1a0f08",.2); x.lineWidth=(boy?.0062:.0045)*k; x.beginPath(); x.moveTo(cx-s*er*.9*k,(ey-.0265)*k); x.quadraticCurveTo(cx,(ey-.034)*k,cx+s*er*1.1*k,(ey-.025)*k); x.stroke();   /* Augenbraue */
      x.fillStyle="rgba(255,105,97,.28)"; x.beginPath(); x.ellipse((fx+s*.052)*k,.257*k,.014*k,.009*k,0,0,7); x.fill(); }
    x.strokeStyle=skinD; x.lineWidth=.0038*k; x.beginPath(); x.arc(fx*k,.244*k,.006*k,.3,Math.PI-.3); x.stroke();                                  /* Nase */
    x.strokeStyle="#8a2f3a"; x.lineWidth=.0055*k; x.lineCap="round"; x.beginPath(); x.arc(fx*k,.262*k,.021*k,.28,Math.PI-.28); x.stroke();          /* Lächeln */
    if(c.on&&c.on.brille){ x.strokeStyle="#6a3cff"; x.lineWidth=.006*k; for(const s of [-1,1]) stern(x,(fx+s*ex0)*k,ey*k,.026*k,"rgba(106,60,255,.35)"); x.beginPath(); x.moveTo((fx-.012)*k,ey*k); x.lineTo((fx+.012)*k,ey*k); x.stroke(); }
    if(c.face&&c.face.cheek>.5){ x.fillStyle=mix(skin,"#7a3a20",.3); for(const [dx,dy] of [[-.05,.246],[-.058,.25],[.05,.246],[.058,.25]]){ x.beginPath(); x.arc((fx+dx)*k,dy*k,.0022*k,0,7); x.fill(); } }   /* Sommersprossen */
    const t=new T.CanvasTexture(cv); t.flipY=false; t.anisotropy=4; t.userData={keep:true};
    /* Speicher schonen: nur die letzten Texturen merken (jede Farb-Änderung in «Meine Figur» erzeugt eine neue) */
    TEXK.push(keyStr); while(TEXK.length>10){ const alt=TEXK.shift(), o=TEX[alt]; delete TEX[alt]; try{ o&&o.dispose(); }catch(e){} }
    return (TEX[keyStr]=t); }

  /* geschlossenes Auge: Hautfarbe mit fröhlichem Bogen (wird wie das Gesicht beleuchtet) */
  const LID={}; function lidMat(T,skin){ if(LID[skin]) return LID[skin]; const cv=document.createElement("canvas"); cv.width=cv.height=64; const x=cv.getContext("2d"); x.fillStyle=skin; x.fillRect(0,0,64,64);
    x.strokeStyle="#4a2a1a"; x.lineWidth=5; x.lineCap="round"; x.beginPath(); x.arc(32,22,17,.35,Math.PI-.35); x.stroke(); const t=new T.CanvasTexture(cv); t.userData={keep:true}; const m=new T.MeshStandardMaterial({map:t,roughness:.78}); m.emissive=new T.Color(0x2a1408); m.emissiveIntensity=.06; m.userData.keep=true; return (LID[skin]=m); }
  /* ================= Figur bauen ================= */
  const MASS=.9, KOPF=.8;   /* Gesamtgrösse wie bisher (ca. 2 m im Spielmass), Kopf etwas kleiner = natürlicher */
  let BIND=null;
  function bind(T){ if(BIND) return BIND; const sk=skelett(T,"kind"), h=new T.Group(); h.scale.setScalar(MASS); h.add(sk.root); h.updateMatrixWorld(true); const B={pos:{},quat:{}};
    for(const b of sk.bones){ B.pos[b.name]=new T.Vector3().setFromMatrixPosition(b.matrixWorld); const q=new T.Quaternion(), s=new T.Vector3(), p=new T.Vector3(); b.matrixWorld.decompose(p,q,s); B.quat[b.name]=q; }
    /* Punkte im Gesicht (aus der Textur-Lage ins Netz zurückgerechnet): Augen und Mund für Blinzeln und Sprechen */
    const r=raw("kind"), find=(u,v)=>{ const {uv,P,idx}=r; for(let t=0;t<idx.length;t+=3){ const a=idx[t],b=idx[t+1],c=idx[t+2], ax=uv[a*2],ay=uv[a*2+1],bx=uv[b*2],by=uv[b*2+1],cx=uv[c*2],cy=uv[c*2+1];
        const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy); if(Math.abs(d)<1e-9) continue; const w1=((by-cy)*(u-cx)+(cx-bx)*(v-cy))/d, w2=((cy-ay)*(u-cx)+(ax-cx)*(v-cy))/d, w3=1-w1-w2; if(w1<-.001||w2<-.001||w3<-.001) continue;
        return new T.Vector3(P[a*3]*w1+P[b*3]*w2+P[c*3]*w3,P[a*3+1]*w1+P[b*3+1]*w2+P[c*3+1]*w3,P[a*3+2]*w1+P[b*3+2]*w2+P[c*3+2]*w3); } return null; };
    B.face={augeL:find(.3145-.034,.218),augeR:find(.3145+.034,.218),mund:find(.3145,.264),stirn:find(.3145,.12)};
    return (BIND=B); }
  /* Zuordnung Knochen → Steuer-Gelenk. Alte Seitenbezeichnung: «L» = x<0 (im Modell «Right…») */
  const MAP=[["Hips",null],["Spine","body"],["Chest","body"],["UpperChest","body"],["Neck","body"],["Head","head"],["RightShoulder","body"],["LeftShoulder","body"],
    ["RightArm","shL",1],["RightForeArm","elL",1],["RightHand","elL",1],["LeftArm","shR",-1],["LeftForeArm","elR",-1],["LeftHand","elR",-1],
    ["RightUpLeg","hipL"],["RightLeg","kneeL"],["RightFoot","footL"],["RightToes","footL"],["LeftUpLeg","hipR"],["LeftLeg","kneeR"],["LeftFoot","footR"],["LeftToes","footR"]];
  function build(T,c){ const B=bind(T), g=new T.Group(), root=new T.Group(); g.add(root); const J={root,swing:[],eyes:[]}, pv={};
    const mat=new T.MeshStandardMaterial({map:textur(T,c,c.texS||1024),skinning:true,roughness:.78,metalness:0}); mat.emissive=new T.Color(0x2a1408); mat.emissiveIntensity=.06;
    const H=haut(T,"kind",mat); H.holder.scale.setScalar(MASS); root.add(H.holder); const by=H.sk.by; by.Head.scale.setScalar(KOPF);
    const piv=(par,v)=>{ const p=new T.Group(); p.position.copy(v); par.add(p); return p; }, P=n=>B.pos[n];
    const sub=(a,b)=>new T.Vector3().subVectors(a,b), len=(a,b)=>P(a).distanceTo(P(b));
    /* Steuer-Gelenke an den echten Gelenk-Punkten (Arme hängen in Ruhe nach unten) */
    for(const [k,side] of [["L","Right"],["R","Left"]]){ const hip=piv(root,P(side+"UpLeg")); J["hip"+k]=hip; const knee=piv(hip,new T.Vector3(0,-len(side+"UpLeg",side+"Leg"),0)); J["knee"+k]=knee; J["foot"+k]=piv(knee,new T.Vector3(0,-len(side+"Leg",side+"Foot"),0)); }
    const HIPY=P("Hips").y, bodyP=piv(root,new T.Vector3(0,HIPY,0)), body=piv(bodyP,new T.Vector3(0,-HIPY,0)); J.body=bodyP; J.bodyY=HIPY; J.bodyIn=body;
    for(const [k,side,s] of [["L","Right",-1],["R","Left",1]]){ const sh=piv(body,P(side+"Arm")); sh.rotation.z=s*.1; J["sh"+k]=sh; const el=piv(sh,new T.Vector3(0,-len(side+"Arm",side+"ForeArm"),0)); el.rotation.x=-.25; J["el"+k]=el; J["hand"+k]=piv(el,new T.Vector3(0,-len(side+"ForeArm",side+"Hand")-.06,0)); }
    const head=piv(body,P("Head")); J.head=head; pv.head=head; pv.legL=J.hipL; pv.legR=J.hipR; pv.armL=J.shL; pv.armR=J.shR;
    /* Gesicht: Lider (Blinzeln) und offener Mund – kleine Flächen direkt auf dem Gesicht */
    const hq=B.quat.Head.clone().invert(), toHead=v=>v?v.clone().multiplyScalar(MASS).sub(P("Head")).applyQuaternion(hq).divideScalar(MASS*.64):null;   /* Punkt im Netz → Koordinaten des Kopf-Knochens */
    const F=window.Figur, skinC=new T.Color(mix(hex(F.SKINS[c.skin]!=null?F.SKINS[c.skin]:F.SKINS[1]),"#e39a6e",.2)), faceQ=hq.clone();
    const flat=(geo,col,pos,dz)=>{ const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col})); if(pos){ m.position.copy(pos); m.quaternion.copy(faceQ); m.translateZ(dz||.012); } m.castShadow=false; by.Head.add(m); return m; };
    const fa=B.face; for(const pnt of [fa.augeL,fa.augeR]){ const e={userData:{open:0}}; const lid=flat(new T.CircleGeometry(.062,16),0xffffff,toHead(pnt),.02); lid.material=lidMat(T,"#"+skinC.getHexString()); lid.scale.set(1,1.15,1); lid.visible=false; e.userData.lid={rotation:{x:0}}; e.lid=lid; J.eyes.push(e); }
    J.mouthOpen=flat(new T.CircleGeometry(.05,16),0x7a2430,toHead(fa.mund),.022); J.mouthOpen.scale.set(1,.75,1); J.mouthOpen.visible=false; J.smile={visible:true}; J.mouth=J.mouthOpen;
    /* Frisur-Teile, Extras – am Kopf-Knochen (Kopf-Koordinaten: y nach oben, z nach vorn) */
    const hairM=new T.MeshStandardMaterial({color:F.HAIRC[c.hc]!=null?F.HAIRC[c.hc]:F.HAIRC[1],roughness:.55}), accM=new T.MeshStandardMaterial({color:c.acc,roughness:.5});
    const kopf=new T.Group(); kopf.quaternion.copy(faceQ); by.Head.add(kopf); const HT=toHead(fa.stirn)||new T.Vector3(0,.55,.2); const top=HT.clone().applyQuaternion(faceQ.clone().invert()); J.kopfG=kopf;
    const lose=[]; const teil=(geo,mat,x,y,z,par)=>{ const m=new T.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; (par||kopf).add(m); if(!par) lose.push(m); return m; };
    const HY=top.y+.16, HR=.5;   /* Scheitelhöhe und ungefährer Kopfradius in Kopf-Koordinaten */
    const sw=(x,y,z)=>{ const p=new T.Group(); p.position.set(x,y,z); kopf.add(p); J.swing.push(p); return p; };
    if(c.hair==="luno"&&!(c.on&&c.on.helm)&&!c.cap){ for(let i=0;i<9;i++){ const a=(i/9-.5)*2.4, sp=teil(new T.ConeGeometry(.075,.2,6),hairM,Math.sin(a)*.3,HY-.03-Math.abs(a)*.05,.1-Math.abs(Math.sin(a))*.1); sp.rotation.z=-a*.45; sp.rotation.x=.25; }
      for(let i=0;i<6;i++){ const a=(i/6-.5)*2; const sp=teil(new T.ConeGeometry(.07,.18,6),hairM,Math.sin(a)*.26,HY-.01,-.14); sp.rotation.z=-a*.4; sp.rotation.x=-.3; } }
    if(c.hair==="zopf"){ const p=sw(0,HY-.12,-.42); J.tail=p; const z=teil(new T.SphereGeometry(.16,12,10),hairM,0,-.2,-.08,p); z.scale.set(.85,1.9,.8); teil(new T.TorusGeometry(.085,.03,6,12),new T.MeshStandardMaterial({color:c.tie||c.acc}),0,0,0,p).rotation.x=1.2; }
    if(c.hair==="zoepfe"){ for(const s of [-1,1]){ const p=sw(s*.46,HY-.28,-.05); const z=teil(new T.SphereGeometry(.13,12,10),hairM,s*.03,-.2,0,p); z.scale.set(.8,1.9,.8); teil(new T.TorusGeometry(.075,.028,6,12),new T.MeshStandardMaterial({color:c.tie||c.acc}),0,0,0,p).rotation.x=Math.PI/2; } }
    if(c.hair==="dutt"){ teil(new T.SphereGeometry(.17,14,12),hairM,0,HY+.1,-.18); teil(new T.TorusGeometry(.11,.03,6,14),new T.MeshStandardMaterial({color:c.tie||c.acc}),0,HY+.01,-.16).rotation.x=Math.PI/2-.3; }
    if(c.hair==="locken"||c.hair==="haarband"){ for(const s of [-1,1]){ const p=sw(s*.42,HY-.42,-.12); const z=teil(new T.SphereGeometry(.15,12,10),hairM,0,-.22,0,p); z.scale.set(.8,2.1,.95); } }
    if(c.hair==="kurzlocken"){ for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; teil(new T.SphereGeometry(.12,10,8),hairM,Math.sin(a)*.3,HY+.02,Math.cos(a)*.3-.1); } teil(new T.SphereGeometry(.14,10,8),hairM,0,HY+.08,-.08); }
    if(c.cap){ const cp=teil(new T.SphereGeometry(HR+.03,18,10,0,Math.PI*2,0,Math.PI/2),accM,0,HY-.34,-.06); cp.scale.set(1,.78,1.02); const sch=teil(new T.CylinderGeometry(.3,.3,.03,16,1,false,0,Math.PI),accM,0,HY-.3,c.hair==="capback"?-.5:.38); sch.rotation.y=c.hair==="capback"?Math.PI/2+Math.PI:Math.PI/2; sch.scale.set(1,1,.9); }
    if(c.on&&c.on.helm){ const hm=teil(new T.SphereGeometry(HR+.06,20,12,0,Math.PI*2,0,Math.PI*.55),new T.MeshStandardMaterial({color:0xe63946,roughness:.3,metalness:.2}),0,HY-.36,-.05); hm.scale.set(1,.85,1.04); teil(new T.BoxGeometry(.1,.05,HR*2.1),new T.MeshStandardMaterial({color:0xffffff,roughness:.4}),0,HY+.1,-.05); }
    if(c.on&&c.on.krone){ const gold=new T.MeshStandardMaterial({color:0xffd23f,roughness:.25,metalness:.7,emissive:new T.Color(0x6b4a00),emissiveIntensity:.35}); teil(new T.CylinderGeometry(.27,.27,.12,16,1,true),gold,0,HY+.1,-.05).material.side=T.DoubleSide; for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; teil(new T.ConeGeometry(.055,.15,5),gold,Math.sin(a)*.27,HY+.22,Math.cos(a)*.27-.05); } }
    if(c.kind==="anzug"){ const hm=teil(new T.SphereGeometry(HR+.2,20,14),new T.MeshStandardMaterial({color:0xcfeeff,transparent:true,opacity:.16,roughness:.05,metalness:.3,depthWrite:false}),0,HY-.4,0); hm.castShadow=false; }
    /* feste Kopf-Teile je Material zu EINEM Netz zusammenfassen */
    { const grp=new Map(); for(const m of lose){ if(m.material.transparent) continue; if(!grp.has(m.material)) grp.set(m.material,[]); grp.get(m.material).push(m); }
      for(const [mt,ms] of grp){ if(ms.length<2) continue; const pos=[], nor=[]; let n=0; for(const m of ms){ m.updateMatrix(); const gg=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(); gg.applyMatrix4(m.matrix); pos.push(gg.attributes.position.array); nor.push(gg.attributes.normal.array); n+=gg.attributes.position.array.length; kopf.remove(m); }
        const Pp=new Float32Array(n), Nn=new Float32Array(n); let o=0; for(let i=0;i<pos.length;i++){ Pp.set(pos[i],o); Nn.set(nor[i],o); o+=pos[i].length; } const mg=new T.BufferGeometry(); mg.setAttribute("position",new T.BufferAttribute(Pp,3)); mg.setAttribute("normal",new T.BufferAttribute(Nn,3)); const mm=new T.Mesh(mg,mt); mm.castShadow=true; kopf.add(mm); } J.spikes=null; }
    /* Umhang am Brust-Knochen */
    if(c.cape||(c.on&&c.on.umhang)){ const cg=new T.Group(); cg.position.copy(P("UpperChest")).add(new T.Vector3(0,.2,-.16)); body.add(cg); J.cape=cg; const geo=new T.PlaneGeometry(.4,.86,6,8), pp=geo.attributes.position;
      for(let i=0;i<pp.count;i++){ const yy=pp.getY(i), xx=pp.getX(i); pp.setX(i,xx*(1+(-yy+.45)*.5)); pp.setZ(i,-Math.abs(xx)*.18*(.6-yy)); } geo.computeVertexNormals(); geo.translate(0,-.45,0);
      const cm=new T.Mesh(geo,new T.MeshStandardMaterial({color:c.kind==="ritter"?0x8e1b3a:c.acc,side:T.DoubleSide,roughness:.75})); cm.castShadow=true; cg.add(cm); cg.rotation.x=.12; }
    const anchor=P("LeftArm").clone().add(new T.Vector3(.05,.15,-.02));   /* Myna sitzt aussen auf der Schulter */
    const fig={g,pv,J,cfg:c,anchor,t:Math.random()*10,blink:2+Math.random()*3,bl:0,cheerT:0,neu:true,H,by,waveT:0,danceT:0};
    H.mesh.onBeforeRender=()=>sync(fig); sync(fig); return fig; }

  /* Steuer-Gelenke → Knochen (vor jedem Bild). Welt = Koordinaten der Figur (ohne J.root) */
  const _q=[], _qa=[]; let _T=null;
  function sync(f){ const T=_T||(_T=window.THREE), B=BIND, J=f.J, by=f.by; if(!B||!by) return; const W=f._W||(f._W={});
    const ctrlQ=name=>{ let o=J[name], q=(f._c||(f._c={}))[name]||(f._c[name]=new T.Quaternion()); q.copy(o.quaternion); o=o.parent; while(o&&o!==J.root){ q.premultiply(o.quaternion); o=o.parent; } return q; };
    const Z=f._z||(f._z=[new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2),new T.Quaternion()]);
    W["Root.003"]=B.quat["Root.003"]; W.HipsCtrl=B.quat.HipsCtrl;
    for(const [bn,cn,arm] of MAP){ const b=by[bn]; if(!b) continue; const w=W[bn]||(W[bn]=new T.Quaternion()); w.copy(B.quat[bn]); if(arm) w.premultiply(arm>0?Z[0]:Z[1]); if(cn) w.premultiply(ctrlQ(cn));
      const pq=W[b.parent.name]; Z[2].copy(pq).invert(); b.quaternion.copy(Z[2]).multiply(w); }
    /* Wippen des Oberkörpers */ const dy=(J.body.position.y-(J.bodyY||0)); if(f._hy==null) f._hy=by.Hips.position.y; by.Hips.position.y=f._hy-dy/(MASS*.64);   /* Hips hängt gedreht (180°) am Hilfsknochen → Vorzeichen */
    f.H.holder.updateMatrixWorld(true); f.H.mesh.skeleton.update(); }

  /* Zusätzliche Bewegungen (Winken, Tanzen) und Gesicht; die Grund-Bewegungen macht weiter Figur.tick */
  function tick(f,dt,o){ const J=f.J; o=o||{};
    if(f.waveT>0){ f.waveT-=dt; const k=Math.max(0,Math.min(1,f.waveT*4,(f.waveD-f.waveT)*5)); J.shR.rotation.z=(2.55+Math.sin(f.t*11)*.28)*k+.1*(1-k); J.shR.rotation.x*=1-k; J.elR.rotation.x=-.25-.5*k; J.head.rotation.z=.12*k; }
    if(f.danceT>0){ f.danceT-=dt; const k=Math.max(0,Math.min(1,f.danceT*3,(f.danceD-f.danceT)*4)), s=Math.sin(f.t*9); J.root.position.y=Math.abs(s)*.1*k; J.body.rotation.y=s*.35*k; J.shL.rotation.z=(-1.4-s*.9)*k-.1*(1-k); J.shR.rotation.z=(1.4-s*.9)*k+.1*(1-k); J.shL.rotation.x*=1-k; J.shR.rotation.x*=1-k; J.hipL.rotation.x=Math.max(0,s)*-.5*k; J.hipR.rotation.x=Math.max(0,-s)*-.5*k; J.head.rotation.z=s*.15*k; }
    const closed=f.bl>0; for(const e of J.eyes) if(e.lid) e.lid.visible=closed; }
  const wave=(f,sec)=>{ if(f&&f.neu){ f.waveD=f.waveT=sec||2.2; } }, dance=(f,sec)=>{ if(f&&f.neu){ f.danceD=f.danceT=sec||2.4; } };
  const ok=()=>{ try{ return !!(MOD()&&MOD().kind&&window.THREE&&window.Figur&&!window.MYNA_FIGUR_ALT); }catch(e){ return false; } };
  window.Figur3D={ok,build,tick,sync,wave,dance,textur};

  /* ================= Hund (Shiba) ================= */
  function hund(T,o){ o=o||{}; const mat=new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.85}); const H=haut(T,"hund",mat), g=new T.Group(); H.holder.scale.setScalar(o.mass||.44); g.add(H.holder); const b=H.sk.by;
    const rest={}; for(const n in b) rest[n]=b[n].position.clone();
    let t=Math.random()*10, freuT=0, sitzK=0, sitzen=false, wT=3+Math.random()*4, kopfY=0;
    const update=(dt,tempo)=>{ t+=dt; const lauf=Math.min(1,Math.max(0,tempo||0)), f=8+(tempo||0)*4, s=Math.sin(t*f), c2=Math.cos(t*f);
      if(freuT>0) freuT-=dt; const fr=freuT>0?Math.min(1,freuT*3):0; sitzK+=((sitzen&&lauf<.05&&!fr?1:0)-sitzK)*Math.min(1,dt*5);
      const bein=(o1,u,ph,vorn)=>{ const a=Math.sin(t*f+ph)*.62*lauf, kn=Math.max(0,-Math.cos(t*f+ph))*.8*lauf; b[o1].rotation.x=a+(vorn?.55:-.8)*sitzK+(fr?Math.sin(t*22+ph)*.25*fr:0); b[u].rotation.x=(vorn?kn:-kn)+(vorn?0:1.5)*sitzK; };
      bein("vl","vlu",0,true); bein("vr","vru",Math.PI,true); bein("hl","hlu",Math.PI,false); bein("hr","hru",0,false);
      const hop=fr?Math.abs(Math.sin(t*11))*.32*fr:0;
      b.koerper.position.y=rest.koerper.y+Math.abs(s)*.035*lauf+hop-.34*sitzK+(lauf?0:Math.sin(t*2.2)*.008); b.koerper.rotation.x=-.55*sitzK+c2*.03*lauf-(fr?Math.sin(t*11)*.12*fr:0); b.koerper.rotation.z=s*.035*lauf;
      b.schwanz.rotation.z=Math.sin(t*(lauf||fr?16:7))*(fr?.75:lauf?.45:.28); b.schwanz.rotation.x=.25*sitzK;
      wT-=dt; if(wT<=0){ wT=2.5+Math.random()*4; kopfY=(Math.random()-.5)*.9; }
      b.kopf.rotation.y+=((lauf?0:kopfY)-b.kopf.rotation.y)*Math.min(1,dt*3); b.kopf.rotation.x=.5*sitzK+(lauf?Math.sin(t*f*2)*.05:Math.sin(t*1.3)*.05)-(fr?.25*fr:0); b.kopf.rotation.z=lauf?0:Math.sin(t*.9)*.08;
      const ohr=(lauf?Math.abs(s)*.25:Math.max(0,Math.sin(t*1.7))*.12)+(fr?.2:0); b.ohrL.rotation.z=-ohr; b.ohrR.rotation.z=ohr; b.ohrL.rotation.x=b.ohrR.rotation.x=-ohr*.6; };
    H.mesh.onBeforeRender=()=>{ H.holder.updateMatrixWorld(true); H.mesh.skeleton.update(); };
    update(0,0); return {g,legs:[],tail:b.schwanz,update,freu:(sec)=>{ freuT=sec||1.6; },sitz:an=>{ sitzen=!!an; },neu:true,H}; }
  window.Hund3D={ok:()=>{ try{ return !!(MOD()&&MOD().hund&&window.THREE&&!window.MYNA_FIGUR_ALT); }catch(e){ return false; } },build:hund};
})();
