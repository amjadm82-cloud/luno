/* MynaLingua 1.0.3 – realistischer Hund (Labrador) für die Block-Welt: Fell-Textur, Brust, Hals, Schnauze, Hängeohren,
   Beine mit Knie und Pfote, wedelnder Segment-Schwanz. Nur Grundformen (three.js r128, keine Fremd-Modelle).
   HundReal.build(THREE,{fell}) → {g, legs:[4 Gruppen], tail, update(dt,tempo)} */
(function(){
  const FELL={};
  function fellTex(T,farbe){ if(FELL[farbe]) return FELL[farbe]; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle=farbe; g.fillRect(0,0,128,128);
    const b=new T.Color(farbe); for(let i=0;i<1400;i++){ const x=Math.random()*128,y=Math.random()*128,l=3+Math.random()*6,k=.75+Math.random()*.5; g.strokeStyle=b.clone().multiplyScalar(k).getStyle(); g.lineWidth=.8+Math.random(); g.beginPath(); g.moveTo(x,y); g.lineTo(x+(Math.random()-.5)*2,y+l); g.stroke(); }
    const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return (FELL[farbe]=t); }
  function build(T,o){ o=o||{}; const fc=o.fell||'#d9b26a', bl=.34, lang=1;
    const M=(col,r,m)=>new T.MeshStandardMaterial({color:col,roughness:r==null?.8:r,metalness:m||0});
    const fellM=new T.MeshStandardMaterial({color:fc,map:fellTex(T,fc),bumpMap:fellTex(T,fc),bumpScale:.6,roughness:.95});
    const dunkel=M(new T.Color(fc).multiplyScalar(.55).getHex(),.9), nase=M(0x121212,.25), auge=M(0x1a0f08,.1,.2), weiss=M(0xffffff,.1);
    const g=new T.Group(), k=new T.Group(); k.scale.setScalar(.62); g.add(k); const y0=bl+.2;
    const sph=new T.SphereGeometry(1,18,14);
    const teil=(mt,sx,sy,sz,x,y,z,par)=>{ const m=new T.Mesh(sph,mt); m.scale.set(sx,sy,sz); m.position.set(x,y,z); m.castShadow=true; (par||k).add(m); return m; };
    teil(fellM,.21,.22,.42,0,y0,0);                    // Rumpf
    teil(fellM,.23,.25,.26,0,y0+.02,.26);              // Brust
    teil(fellM,.17,.12,.3,0,y0-.1,.02);                // Bauch
    teil(fellM,.2,.2,.2,0,y0+.02,-.27);                // Hinterteil
    const hals=new T.Group(); hals.position.set(0,y0+.12,.34); k.add(hals);
    const hm=teil(fellM,.11,.16,.11,0,.08,.04,hals); hm.rotation.x=-.6;
    const kopf=new T.Group(); kopf.position.set(0,.22,.12); hals.add(kopf);
    teil(fellM,.15,.14,.16,0,0,0,kopf);                // Schädel
    const sL=.17*.75; teil(fellM,.075,.07,sL*.75,0,-.04,.12+sL*.4,kopf); // Schnauze
    teil(nase,.04,.032,.03,0,-.015,.14+sL*.85,kopf);   // Nase
    teil(M(0x5a2d2d,.6),.05,.012,.05,0,-.085,.1+sL*.5,kopf); // Maul
    const ohren=[];
    for(const sx of [-1,1]){ teil(auge,.028,.028,.02,sx*.07,.04,.13,kopf); teil(weiss,.008,.008,.006,sx*.075,.05,.148,kopf);
      const oh=teil(dunkel,.035,.1,.07,sx*.14,0,-.01,kopf); oh.rotation.z=sx*.25; oh.userData.ohr=sx; ohren.push(oh); }
    const legs=[];
    for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]){ const ob=new T.Group(); ob.position.set(sx*.12,y0-.05,sz*.26); k.add(ob);
      teil(fellM,.055,bl*.36,.06,0,-bl*.3,0,ob); const unten=new T.Group(); unten.position.y=-bl*.6; ob.add(unten);
      teil(fellM,.04,bl*.3,.045,0,-bl*.22,0,unten); teil(fellM,.055,.035,.07,0,-bl*.47,.02,unten); ob.userData.unten=unten; legs.push(ob); }
    const tail=new T.Group(); tail.position.set(0,y0+.12,-.4); k.add(tail); let kette=tail;
    for(let i=0;i<4;i++){ const sg=new T.Group(); sg.position.z=i?-.42/4:0; sg.rotation.x=.35; kette.add(sg); teil(fellM,.035-i*.005,.035-i*.005,.42/8,0,0,-.42/8,sg); kette=sg; }
    let t=Math.random()*10;
    const update=(dt,tempo)=>{ t+=dt; const lauf=Math.min(1,tempo||0), f=7+(tempo||0)*3;
      legs.forEach((b,i)=>{ const ph=t*f+(i===0||i===3?0:Math.PI); b.rotation.x=Math.sin(ph)*.55*lauf; b.userData.unten.rotation.x=Math.max(0,-Math.cos(ph))*.6*lauf; });
      tail.rotation.y=Math.sin(t*(lauf?9:6))*(lauf?.35:.6); tail.rotation.x=-.25;
      kopf.rotation.x=lauf?Math.sin(t*f*2)*.04:Math.max(0,Math.sin(t*.7))*.35; kopf.rotation.y=lauf?0:Math.sin(t*.4)*.3;
      ohren.forEach(oh=>{ oh.rotation.z=oh.userData.ohr*(.25+(lauf?Math.abs(Math.sin(t*f))*.35:Math.max(0,Math.sin(t*1.3))*.2)); });
      k.position.y=lauf?Math.abs(Math.sin(t*f))*.02:0; };
    return {g,legs,tail,update}; }
  window.HundReal={build};
})();
