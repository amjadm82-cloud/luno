/* MynaLingua – Block-Welt Teil 2: begehbare Gebäude und neue Spiele (Gesamtauftrag Teil 7)
   • Raum-System: jedes Gebäude hat einen echten 3D-Innenraum. Die Figur läuft durch die Tür hinein, bewegt sich frei im Raum,
     geht zu den Sachen hin (Knopf «Anschauen/Kaufen»), und steht beim Verlassen wieder vor der Tür.
   • Myna-Bank (Ryans Idee): Geld holen (Lernaufgaben), Sparen («aus 1 werden 2»), Sparbuch, Kontostand – nur Spielgeld.
   Alles ab 4: sanft, nichts Gruseliges, Fehler kosten nie Taler. Keine echten Marken.
   Welt2.init(api) wird aus der Block-Welt aufgerufen; api enthält three.js, Szene, Spieler und Spiel-Funktionen. */
(function(){
  let A=null, T=null; const ROOMS={}, EXT={}; let roomN=0, busy=false, actBtn=null, fadeEl=null;
  const EN=()=>A&&A.lang()==="en", L=(de,en)=>EN()?en:de;
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let BANK={holen:{aufgaben:5,talerProAufgabe:5},sparen:{knoepfe:[1,5,15,50,100,200,400],max:1000,faktor:2,aufgabenBisAuszahlung:10,warteSekunden:60,maxAuszahlung:1000,maxEinlagen:1}};
  fetch("config/bank.json",{cache:"no-cache"}).then(r=>r.json()).then(c=>{ BANK=Object.assign(BANK,c); }).catch(()=>{});

  /* ---------- Texturen (alles selbst gezeichnet, keine Bilder von aussen) ---------- */
  function canvasTex(w,h,draw,rep){ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); draw(x,w,h); const t=new T.CanvasTexture(c); if(rep){ t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(rep[0],rep[1]); } t.anisotropy=4; return t; }
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function marble(base,vein,rep){ return canvasTex(512,512,(x,w,h)=>{ x.fillStyle=base; x.fillRect(0,0,w,h); x.globalAlpha=.35; x.strokeStyle=vein;
      for(let i=0;i<18;i++){ x.lineWidth=rnd(.6,2.4); x.beginPath(); let px=rnd(0,w), py=rnd(0,h); x.moveTo(px,py); for(let k=0;k<8;k++){ px+=rnd(-70,70); py+=rnd(20,80); x.lineTo(px,py); } x.stroke(); }
      x.globalAlpha=.12; x.strokeStyle="#000"; x.lineWidth=2; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*w/4,0); x.lineTo(i*w/4,h); x.stroke(); x.beginPath(); x.moveTo(0,i*h/4); x.lineTo(w,i*h/4); x.stroke(); } },rep); }
  function wood(base,line,rep){ return canvasTex(256,256,(x,w,h)=>{ x.fillStyle=base; x.fillRect(0,0,w,h); for(let i=0;i<8;i++){ x.fillStyle=i%2?"rgba(0,0,0,.06)":"rgba(255,255,255,.05)"; x.fillRect(0,i*h/8,w,h/8); x.strokeStyle=line; x.globalAlpha=.25; x.beginPath(); x.moveTo(0,i*h/8); x.lineTo(w,i*h/8); x.stroke(); x.globalAlpha=1; } for(let i=0;i<40;i++){ x.strokeStyle="rgba(80,40,10,.12)"; x.beginPath(); const y=rnd(0,h); x.moveTo(0,y); x.bezierCurveTo(w*.3,y+rnd(-6,6),w*.6,y+rnd(-6,6),w,y); x.stroke(); } },rep); }
  function tiles(a,b,rep){ return canvasTex(256,256,(x,w,h)=>{ for(let i=0;i<4;i++) for(let j=0;j<4;j++){ x.fillStyle=(i+j)%2?a:b; x.fillRect(i*64,j*64,64,64); } x.strokeStyle="rgba(0,0,0,.15)"; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,h); x.moveTo(0,i*64); x.lineTo(w,i*64); x.stroke(); } },rep); }
  function label(text,emoji,bg,fg,w,h){ return canvasTex(w||512,h||128,(x,W,H)=>{ x.fillStyle=bg||"#1f2340"; const r=H*.22; x.beginPath(); x.moveTo(r,0); x.arcTo(W,0,W,H,r); x.arcTo(W,H,0,H,r); x.arcTo(0,H,0,0,r); x.arcTo(0,0,W,0,r); x.fill();
      x.fillStyle=fg||"#fff"; x.textAlign="center"; x.textBaseline="middle"; x.font=`900 ${Math.round(H*.52)}px Nunito, Arial, sans-serif`; x.fillText((emoji?emoji+" ":"")+text,W/2,H*.54); }); }
  const std=(col,o)=>new T.MeshStandardMaterial(Object.assign({color:col,roughness:.5},o||{}));
  function box(par,w,h,d,mat,x,y,z,o){ const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=!(o&&o.noShadow); m.receiveShadow=true; par.add(m); return m; }
  function cylm(par,r1,r2,h,mat,x,y,z,seg){ const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg||24),mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; par.add(m); return m; }
  function sph(par,r,mat,x,y,z){ const m=new T.Mesh(new T.SphereGeometry(r,20,14),mat); m.position.set(x,y,z); m.castShadow=true; par.add(m); return m; }
  function plant(par,x,z,s){ s=s||1; const pot=cylm(par,.32*s,.24*s,.5*s,std(0xb5643c,{roughness:.8}),x,.25*s,z); const lm=std(0x2f9e57,{roughness:.7});
    for(let i=0;i<7;i++){ const l=sph(par,(.28+Math.random()*.12)*s,lm,x+rnd(-.25,.25)*s,(.75+Math.random()*.6)*s,z+rnd(-.25,.25)*s); l.scale.y=1.3; } return pot; }
  function npc(par,x,z,ry,cfg){ try{ const f=A.Figur.build(T,Object.assign({fig:"b_forscher",texS:512},cfg||{})); /* Nebenfiguren: kleinere Textur */ f.g.position.set(x,0,z); f.g.rotation.y=ry||0; f.g.userData.figur=1; /* 1.0.5: Figuren bleiben für die Raum-Kamera immer ganz (kein durchsichtiger Bauch) */ f.g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); par.add(f.g); return f; }catch(e){ return null; } }
  function textPlane(par,tex,w,h,x,y,z,ry){ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true})); m.position.set(x,y,z); m.rotation.y=ry||0; par.add(m); return m; }

  /* ---------- Raum-System ---------- */
  function makeRoom(id,spec){ const R={id,W:spec.W,D:spec.D,H:spec.H||4.8,x:1400+(roomN++)*120,z:0,solids:[],spots:[],npcs:[],ticks:[],cam:spec.cam||6.2,title:spec.title};
    const g=new T.Group(); g.position.set(R.x,0,R.z); g.visible=false; A.scene.add(g); R.g=g; const {W,D,H}=R;
    const fl=new T.Mesh(new T.PlaneGeometry(W,D),spec.floor||std(0xdddddd)); fl.rotation.x=-Math.PI/2; fl.position.y=.025; fl.receiveShadow=true; fl.userData.huelle=1; g.add(fl);
    const wm=spec.wall||std(0xf2efe8,{roughness:.9}); const wall=(w,x,z,ry)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,H),wm); m.position.set(x,H/2,z); m.rotation.y=ry; m.receiveShadow=true; m.castShadow=true; m.userData.huelle=1; /* Raumhülle: die Kamera rechnet Wände selbst (index.html raumFrei) */ g.add(m); return m; };
    wall(W,0,-D/2,0); wall(D,-W/2,0,Math.PI/2); wall(D,W/2,0,-Math.PI/2); const dw=2.6; wall((W-dw)/2,-(W+dw)/4,D/2,Math.PI); wall((W-dw)/2,(W+dw)/4,D/2,Math.PI);
    const lintel=new T.Mesh(new T.PlaneGeometry(dw,H-3),wm); lintel.position.set(0,3+(H-3)/2,D/2); lintel.rotation.y=Math.PI; lintel.userData.huelle=1; g.add(lintel);
    /* Ausgangstür mit Glas, Licht draussen */ const glass=new T.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.45,roughness:.05,metalness:.4}); box(g,dw,3,.08,glass,0,1.5,D/2+.05,{noShadow:true});
    const out=new T.Mesh(new T.PlaneGeometry(dw,3),new T.MeshBasicMaterial({color:0xcfeeff})); out.position.set(0,1.5,D/2+.12); out.rotation.y=Math.PI; out.userData.huelle=1; g.add(out);
    const ce=new T.Mesh(new T.PlaneGeometry(W,D),spec.ceil||std(0xffffff,{roughness:1})); ce.rotation.x=Math.PI/2; ce.position.y=H; ce.castShadow=true; ce.userData.huelle=1; g.add(ce);
    const base=std(spec.trim||0xcfc6b8); for(const [w,x,z,ry] of [[W,0,-D/2+.03,0],[D,-W/2+.03,0,Math.PI/2],[D,W/2-.03,0,-Math.PI/2]]){ const b=new T.Mesh(new T.BoxGeometry(w,.18,.05),base); b.position.set(x,.09,z); b.rotation.y=ry; g.add(b); }
    /* Licht: warme Deckenlampen + Grundhelligkeit */ const amb=new T.HemisphereLight(0xfffaf0,0x6a5a4a,.35); g.add(amb);
    const nl=spec.lights||[[-W/4,-D/4],[W/4,-D/4],[0,D/4]]; for(const [lx,lz] of nl){ const p=new T.PointLight(0xfff1dc,.6,Math.max(W,D)*1.2,1.6); p.position.set(lx,H-.4,lz); g.add(p);
      const lamp=new T.Mesh(new T.CylinderGeometry(.45,.45,.06,24),new T.MeshBasicMaterial({color:0xfff7e0})); lamp.position.set(lx,H-.03,lz); g.add(lamp); }
    R.solid=(cx,cz,w,d)=>R.solids.push([cx-w/2,cx+w/2,cz-d/2,cz+d/2]);
    R.spot=(id,cx,cz,lab,fn,r)=>R.spots.push({id,x:cx,z:cz,label:lab,fn,r:r||1.8});
    R.free=(px,py,pz)=>{ const lx=px-R.x, lz=pz-R.z; if(py<-.01||py>H-2.1) return false; if(Math.abs(lx)>W/2-.45||lz<-D/2+.45||lz>D/2-.45) return false; for(const [x0,x1,z0,z1] of R.solids) if(lx>x0-.35&&lx<x1+.35&&lz>z0-.35&&lz<z1+.35) return false; return true; };
    R.entry=[0,D/2-4.2]; R.spot("exit",0,D/2-.9,()=>L("🚪 Raus","🚪 Out"),()=>leave(),1.6);
    ROOMS[id]=R; return R; }
  const local=(R,lx,lz)=>[R.x+lx,R.z+lz];

  function fade(fn){ if(!fadeEl){ fadeEl=document.createElement("div"); fadeEl.style.cssText="position:fixed;inset:0;background:#0b1024;opacity:0;pointer-events:none;transition:opacity .28s;z-index:60"; document.body.append(fadeEl); }
    /* 1.0.5: Der Kamera-Wechsel (rein/raus) passiert immer im Dunkeln:
       1. dunkel blenden und erst umschalten, wenn das Bild wirklich dunkel ist – auf sehr langsamen Geräten wird die Blende hart geschlossen;
       2. wieder hell, sobald zwei Bilder mit der neuen Kamera gezeichnet sind (spätestens nach 0,5 s);
       3. eine ältere Blende kann eine neue nicht mehr aufhellen (fadeNr), und nach 4 s wird es in jedem Fall wieder hell. */
    const nr=++fadeNr, t0=performance.now(); let auf=false;
    const hell=()=>{ if(auf||nr!==fadeNr) return; auf=true; fadeEl.style.transition="opacity .28s"; fadeEl.style.opacity="0"; };
    fadeEl.style.transition="opacity .28s"; fadeEl.style.opacity="1"; setTimeout(hell,4000);
    let war=false; const um=()=>{ if(war) return; war=true; try{ fn(); }catch(e){ console.error(e); }   /* fn läuft immer genau einmal */
      try{ requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(hell,70))); }catch(e){} setTimeout(hell,500); };
    const los=()=>{ let o=1; try{ o=+getComputedStyle(fadeEl).opacity; }catch(e){}
      if(o>=.97) return um(); if(performance.now()-t0<700){ setTimeout(los,40); return; }
      /* sehr langsames Gerät: hart schliessen, ein Bild abwarten, dann umschalten */
      fadeEl.style.transition="none"; fadeEl.style.opacity="1"; try{ void fadeEl.offsetWidth; }catch(e){}
      let dran=false; const go=()=>{ if(dran) return; dran=true; um(); }; try{ requestAnimationFrame(()=>requestAnimationFrame(go)); }catch(e){} setTimeout(go,450); };
    setTimeout(los,300); }
  let fadeNr=0;
  /* Rein: Tür geht auf, Figur läuft hinein, dann steht sie im Raum */
  function enter(id){ const R=ROOMS[id], E=EXT[id]; if(!R||A.S.room||busy) return; busy=true; busyAt=Date.now(); const S=A.S, pp=A.player.position; if(S.drive) A.exitCar();
    A.releaseInput(); if(E&&E.door) E.door.open=1; A.sfx("tick");
    const tx=E?E.doorX:pp.x, tz=E?E.doorZ:pp.z; let t=0; const walk=dt=>{ t+=dt; const dx=tx-pp.x, dz=tz-pp.z, d=Math.hypot(dx,dz); if(d>.15){ pp.x+=dx/d*Math.min(d,dt*4); pp.z+=dz/d*Math.min(d,dt*4); S.faceYaw=Math.atan2(dx,dz); } if(t>.75) return false; };
    S.wfx.push(walk);
    setTimeout(()=>fade(()=>{ S.roomBack=E?{x:E.outX,z:E.outZ,yaw:E.outYaw}:{x:pp.x,z:pp.z,yaw:S.yaw}; S.room=R; if(A.scene.fog){ R.fogFar=A.scene.fog.far; R.fogNear=A.scene.fog.near; A.scene.fog.far=1e4; A.scene.fog.near=9e3; } R.g.visible=true; const [ex,ez]=local(R,R.entry[0],R.entry[1]); pp.set(ex,0,ez); S.vy=0; S.onGround=true; S.yaw=0; S.pitch=.32; S.faceYaw=Math.PI; S.camSnap=true;
      busy=false; A.resetMove("Raum betreten"); exitTick(); if(E&&E.door) E.door.open=0; if(R.onEnter) R.onEnter(); }),650); }
  let busyAt=0;
  function leave(force){ const S=A.S, R=S.room; if(!R) return; if(busy&&!(force&&Date.now()-busyAt>1500)) return; busy=true; busyAt=Date.now(); holenRun++; try{ A.releaseInput(); }catch(e){} closeUI();
    /* offene Aufgaben-/Prüf-Fenster schliessen, damit nichts hängen bleibt */ A.root.querySelectorAll(".rg-shop").forEach(e=>e.remove()); document.querySelectorAll(".pf-ov").forEach(e=>e.remove());
    fade(()=>{ busy=false; R.g.visible=false; S.room=null; if(A.scene.fog&&R.fogFar){ A.scene.fog.far=R.fogFar; A.scene.fog.near=R.fogNear; } const b=S.roomBack||{x:0,z:7,yaw:Math.PI}; A.player.position.set(b.x,0,b.z); S.yaw=b.yaw; S.faceYaw=b.yaw+Math.PI; S.camSnap=true; S.vy=0; S.onGround=true; A.resetMove("Raum verlassen"); if(R.onLeave) R.onLeave(); if(actBtn) actBtn.hidden=true; exitTick(); }); }

  /* Grosser Raus-Knopf: immer sichtbar, solange man in einem Gebäude ist – auch über offenen Fenstern und Aufgaben */
  let exitBtn=null;
  function exitTick(){ if(!exitBtn){ exitBtn=document.createElement("button"); exitBtn.id="w2-exit"; exitBtn.setAttribute("translate","no"); exitBtn.hidden=true; document.body.append(exitBtn);
      exitBtn.onpointerdown=e=>{ e.stopPropagation(); e.preventDefault(); leave(true); }; }
    const R=A.S.room, show=!!R&&!busy&&!document.querySelector(".rg-shop.w2"); if(exitBtn.hidden===show) exitBtn.hidden=!show; const t=L("🚪 Raus","🚪 Exit"); if(exitBtn.textContent!==t) exitBtn.textContent=t; }
  /* Knopf unten: nächstgelegene Sache im Raum */
  function actTick(){ const S=A.S, R=S.room; if(!actBtn){ actBtn=document.createElement("button"); actBtn.className="rg-site"; actBtn.id="w2-act"; actBtn.hidden=true; A.root.append(actBtn); actBtn.onpointerdown=e=>{ e.stopPropagation(); e.preventDefault(); const sp=actBtn._sp; if(sp) sp.fn(); }; }
    if(!R||document.querySelector(".rg-shop,.ws-ov,.pf-ov")){ if(!actBtn.hidden) actBtn.hidden=true; return; } const pp=A.player.position; let best=null, bd=1e9;
    for(const sp of R.spots){ const d=Math.hypot(pp.x-(R.x+sp.x),pp.z-(R.z+sp.z)); if(d<sp.r&&d<bd){ best=sp; bd=d; } }
    for(const sp of R.spots) if(sp.auto&&sp!==best) sp._armed=true;
    if(best&&best.auto&&best._armed!==false){ best._armed=false; best.fn(); return; }
    if(!best){ actBtn.hidden=true; actBtn._sp=null; return; } const lab=typeof best.label==="function"?best.label():best.label; if(actBtn._sp!==best||actBtn.textContent!==lab){ actBtn.textContent=lab; actBtn._sp=best; } actBtn.hidden=false; }

  /* Fenster im Laden-Stil */
  function ui(cls,html){ closeUI(); const d=document.createElement("div"); d.className="rg-shop "+cls; d.innerHTML=`<div class="box"><button class="rg-xbtn" aria-label="${L("Schliessen","Close")}">✕</button>${html}</div>`; A.root.append(d); return d; }
  function closeUI(){ A.root.querySelectorAll(".rg-shop.w2").forEach(e=>e.remove()); }
  /* Kaufen-Knopf: nie «disabled» (sonst passiert beim Antippen gar nichts). Zu wenig Taler → Knopf zeigt «🪙 noch X», Antippen = Myna-Hinweis */
  function buyBtn(attr,can,price,label){ const miss=Math.max(0,price-A.S.taler); return can?`<button class="close bk-go" ${attr} style="background:#5ee6c4">${label} 🪙 ${price}</button>`:`<button class="close bk-go bk-miss" ${attr} data-miss="${miss}" style="background:#ddd">🪙 ${L("noch","need")} ${miss}</button>`; }
  function missHint(n){ A.sfx("bad"); A.say(L(`Dafür brauchst du noch ${n} Taler – sag Wörter oder hol Geld in der Bank!`,`You need ${n} more coins – say words or get money at the bank!`)); }
  const on=(d,sel,fn)=>d.querySelectorAll(sel).forEach(b=>b.onpointerdown=e=>{ e.stopPropagation(); e.preventDefault(); fn(b,e); });

  /* ================= MYNA-BANK ================= */
  const today=()=>new Date().toISOString().slice(0,10);
  const spar=()=>A.store.get("bank.spar",null), setSpar=v=>A.store.set("bank.spar",v);
  const lernZ=()=>+A.store.get("bank.lernZaehler",0)||0;
  /* Wartezeit: warteSekunden Spielzeit (zählt nur, solange gespielt wird) ODER aufgabenBisAuszahlung gelöste Aufgaben */
  let sparSec=null, sparSaveT=0;
  function sparGone(s){ return sparSec!=null?sparSec:(+s.sec||0); }
  function secLeft(s){ s=s||spar(); if(!s) return 0; if(s.sec==null&&s.day&&today()>s.day) return 0; return Math.max(0,Math.ceil((+BANK.sparen.warteSekunden||60)-sparGone(s))); }
  function sparLeft(s){ return Math.max(0,BANK.sparen.aufgabenBisAuszahlung-(lernZ()-(s.z0||0))); }
  function sparReady(s){ s=s||spar(); if(!s) return false; return secLeft(s)<=0||sparLeft(s)<=0; }
  /* Uhr: jede Sekunde, solange die Block-Welt offen und die App sichtbar ist (auch wenn ein Fenster offen ist) */
  setInterval(()=>{ try{ if(A&&A.root&&A.root.isConnected&&document.visibilityState!=="hidden") bankTick(); }catch(e){} },1000);
  function bankTick(){ const s=spar(); if(!s){ sparSec=null; return; } if(sparSec==null) sparSec=+s.sec||0; if(sparReady(s)){ const el=document.querySelector(".bk-ov [data-count]:not(.ready)"); if(el) bankUI("abholen",true); return; } sparSec+=1; sparSaveT+=1;
    if(sparSaveT>3){ sparSaveT=0; s.sec=sparSec; setSpar(s); } const el=document.querySelector(".bk-ov [data-count]"); if(el){ const tx=countTxt(s); if(el.textContent!==tx) el.textContent=tx; if(sparReady(s)) bankUI("abholen",true); } }
  /* Auszahlung: Betrag × Faktor, aber höchstens maxAuszahlung (Ryan: 800 → 1000) */
  const payout=b=>Math.min(Math.round(b*(+BANK.sparen.faktor||2)),Math.max(b,+BANK.sparen.maxAuszahlung||1000));
  const mmss=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
  function countTxt(s){ const sl=secLeft(s), al=sparLeft(s); return sparReady(s)?L("Fertig! Jetzt abholen!","Ready! Collect it now!"):L(`⏳ Noch ${mmss(sl)} – oder ${al} Aufgaben lösen`,`⏳ ${mmss(sl)} left – or solve ${al} tasks`); }
  function buildBankExterior(){ const x=44, z=21, g=new T.Group(); g.position.set(x,0,z); A.scene.add(g);
    const stone=std(0xf3efe6,{roughness:.55}), stone2=std(0xe2dccf,{roughness:.6}), gold=std(0xf2c14e,{metalness:.9,roughness:.25,envMap:A.ENV}), glass=new T.MeshStandardMaterial({color:0x9fd4f0,transparent:true,opacity:.5,metalness:.6,roughness:.05,envMap:A.ENV});
    box(g,13,.4,10,stone2,0,.2,0); for(let i=0;i<3;i++) box(g,8-i*.4,.22,1.2-i*.25,stone2,0,.11+i*.22,-5.5+i*.25); // Sockel und Treppe
    box(g,12,6,8.4,stone,0,3.4,.4); box(g,13,.6,9.4,stone2,0,6.7,.4); // Haus und Gesims
    const ped=new T.Shape(); ped.moveTo(-6.6,0); ped.lineTo(6.6,0); ped.lineTo(0,2.2); ped.lineTo(-6.6,0); const pg=new T.Mesh(new T.ExtrudeGeometry(ped,{depth:.6,bevelEnabled:false}),stone2); pg.position.set(0,7,-4.6); g.add(pg); // Giebel
    for(let i=0;i<6;i++){ const cx=-5+i*2; cylm(g,.38,.42,5.6,stone,cx,3.4,-4.6,20); box(g,1,.3,1,stone2,cx,.65,-4.6); box(g,1,.3,1,stone2,cx,6.25,-4.6); } // Säulen
    const door=new T.Group(); door.position.set(0,0,-4.25); g.add(door); const dl=new T.Group(), dr=new T.Group(); dl.position.x=-1.2; dr.position.x=1.2; door.add(dl,dr);
    box(dl,1.18,3.2,.1,glass,.59,2.0,0,{noShadow:true}); box(dr,1.18,3.2,.1,glass,-.59,2.0,0,{noShadow:true}); box(dl,.06,3.2,.14,gold,1.15,2.0,0); box(dr,.06,3.2,.14,gold,-1.15,2.0,0);
    box(g,2.8,.2,.25,gold,0,3.7,-4.3); for(const s of [-1,1]) box(g,.15,3.4,.25,gold,s*1.3,2.0,-4.3);
    const sign=textPlane(g,label("MYNA-BANK","🏦","#1f2340","#ffd36e",768,160),5.6,1.15,0,7.6,-4.95,Math.PI); sign.rotation.y=Math.PI;
    for(const s of [-1,1]){ plant(g,s*3.4,-5.7,.9); } for(const s of [-1,1]) { const lamp=new T.PointLight(0xfff1c8,.6,8,2); lamp.position.set(s*2.2,4.2,-5.2); g.add(lamp); }
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); A.solidBox(x-6.6,x+6.6,z-4.0,z+4.7,7);
    EXT.bank={door:{dl,dr,open:0},doorX:x,doorZ:z-4.6,outX:x,outZ:z-7.2,outYaw:Math.PI};
    A.S.wfx.push(dt=>{ const d=EXT.bank.door, k=d.open?1:0; d.cur=(d.cur||0)+(k-(d.cur||0))*Math.min(1,dt*6); dl.rotation.y=-d.cur*1.4; dr.rotation.y=d.cur*1.4; }); }
  function buildBankRoom(){ const fl=new T.MeshStandardMaterial({map:marble("#f4efe6","#8a7b66",[4,3]),roughness:.12,metalness:.05,envMap:A.ENV,envMapIntensity:.6});
    const R=makeRoom("bank",{W:20,D:16,H:5.4,floor:fl,wall:std(0xf6f1e7,{roughness:.85}),trim:0xc9a96a,lights:[[-6,-4],[0,-4],[6,-4],[-5,3],[5,3]],cam:6.5}); const g=R.g, {W,D}=R;
    const wood1=new T.MeshStandardMaterial({map:wood("#8a5a34","#5a3a1a",[2,1]),roughness:.45}), gold=std(0xf2c14e,{metalness:.9,roughness:.22,envMap:A.ENV}), dark=std(0x2b3140,{roughness:.4,metalness:.3}),
      glass=new T.MeshStandardMaterial({color:0xcfeeff,transparent:true,opacity:.28,roughness:.04,metalness:.5,envMap:A.ENV,depthWrite:false}), steel=std(0xd9dde3,{metalness:.95,roughness:.18,envMap:A.ENV});
    /* Säulen */ for(const [x,z] of [[-6,-1],[6,-1],[-6,4],[6,4]]){ cylm(g,.42,.42,5.4,std(0xf3efe6,{roughness:.4}),x,2.7,z,24); box(g,1.05,.3,1.05,std(0xe2dccf),x,.15,z); box(g,1.05,.3,1.05,std(0xe2dccf),x,5.2,z); R.solid(x,z,.9,.9); }
    /* Schalter mit Glas und Bankangestellter */ box(g,9,1.15,1.1,wood1,0,.575,-3.2); box(g,9.2,.08,1.3,std(0x2b2d42,{roughness:.2,metalness:.2}),0,1.19,-3.2); for(let i=0;i<4;i++) box(g,.06,1.3,.06,gold,-4.5+i*3,1.85,-2.75);
    box(g,9,1.3,.04,glass,0,1.85,-2.75,{noShadow:true}); box(g,9.1,.08,.12,gold,0,2.52,-2.75); R.solid(0,-3.2,9,1.1);
    const clerk=npc(g,0,-4.3,0,{fig:"m_forscher",shirt:0x2f6fd6,pants:0x1f2340,acc:0xffd36e}); if(clerk){ R.npcs.push(clerk); R.tapTargets=[{obj:clerk.g,fn:()=>bankUI()}]; }
    textPlane(g,label(L("Schalter","Counter"),"💬","#2f6fd6","#fff",512,128),1.6,.4,0,2.85,-2.7,0);
    /* Tresor hinter Glas */ const vg=new T.Group(); vg.position.set(0,0,-D/2+.35); g.add(vg); box(vg,5,4.2,.4,dark,0,2.1,0); const vd=new T.Group(); vd.position.set(0,2.1,.25); vg.add(vd);
    const disk=cylm(vd,1.5,1.5,.3,steel,0,0,0,40); disk.rotation.x=Math.PI/2; const hub=cylm(vd,.35,.35,.5,gold,0,0,.15,24); hub.rotation.x=Math.PI/2; for(let i=0;i<4;i++){ const s=box(vd,.12,1.4,.12,gold,0,0,.35); s.rotation.z=i*Math.PI/4; } for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; const b=cylm(vd,.08,.08,.12,steel,Math.cos(a)*1.25,Math.sin(a)*1.25,.2,10); b.rotation.x=Math.PI/2; }
    R.vault=vd; box(g,7,3.6,.05,glass,0,1.8,-D/2+1.9,{noShadow:true}); box(g,7.1,.1,.12,gold,0,3.6,-D/2+1.9); R.solid(0,-D/2+1.2,7.2,1.8);
    /* Geldautomat */ box(g,1.2,2.2,.7,std(0x3b4a6b,{roughness:.35,metalness:.4}),-W/2+.8,1.1,-.5); const scr=textPlane(g,label("123","🪙","#0b1b3a","#6ef0ff",256,192),.7,.5,-W/2+1.16,1.55,-.5,Math.PI/2); R.atmScreen=scr; box(g,.05,.25,.5,steel,-W/2+1.18,1.05,-.5); R.solid(-W/2+.8,-.5,1.2,.8);
    textPlane(g,label(L("Geldautomat","Cash machine"),"🏧","#3b4a6b","#fff",512,128),1.4,.35,-W/2+1.16,2.4,-.5,Math.PI/2);
    /* Wartebereich, Pflanzen, Uhr, Kunden */ for(let i=0;i<3;i++){ const cx=W/2-1.2, cz=1.2+i*1.1; box(g,.8,.45,.8,std(0xc0392b,{roughness:.8}),cx,.45,cz); box(g,.12,.6,.8,std(0xc0392b,{roughness:.8}),cx+.38,.85,cz); for(const [ox,oz] of [[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]]) cylm(g,.03,.03,.45,steel,cx+ox,.22,cz+oz,8); R.solid(cx,cz,.9,.9); }
    for(const [x,z] of [[-W/2+.7,-D/2+.7],[W/2-.7,-D/2+.7],[-W/2+.7,D/2-.9],[W/2-.7,D/2-.9],[-3.2,D/2-.9],[3.2,D/2-.9]]){ plant(g,x,z,1.2); R.solid(x,z,.8,.8); }
    const clockTex=document.createElement("canvas"); clockTex.width=clockTex.height=256; const ct=new T.CanvasTexture(clockTex); const clock=new T.Mesh(new T.CircleGeometry(.7,40),new T.MeshBasicMaterial({map:ct})); clock.position.set(-4.2,4.0,-D/2+.02); g.add(clock); const rim=new T.Mesh(new T.TorusGeometry(.72,.06,10,40),gold); rim.position.copy(clock.position); g.add(rim);
    const drawClock=()=>{ const x=clockTex.getContext("2d"), n=new Date(); x.fillStyle="#fffdf5"; x.fillRect(0,0,256,256); x.translate(128,128); x.strokeStyle="#1f2340"; for(let i=0;i<12;i++){ x.save(); x.rotate(i/12*Math.PI*2); x.lineWidth=i%3?3:7; x.beginPath(); x.moveTo(0,-104); x.lineTo(0,-88); x.stroke(); x.restore(); }
      const hand=(a,l,w)=>{ x.save(); x.rotate(a); x.lineWidth=w; x.lineCap="round"; x.beginPath(); x.moveTo(0,10); x.lineTo(0,-l); x.stroke(); x.restore(); }; hand((n.getHours()%12+n.getMinutes()/60)/12*Math.PI*2,55,9); hand(n.getMinutes()/60*Math.PI*2,85,6); x.strokeStyle="#d7263d"; hand(n.getSeconds()/60*Math.PI*2,92,2); x.setTransform(1,0,0,1,0,0); ct.needsUpdate=true; };
    drawClock(); let ck=0; R.ticks.push(dt=>{ ck+=dt; if(ck>1){ ck=0; drawClock(); } if(R.vault) R.vault.rotation.z+=dt*.05; });
    const kunden=[["b_renn",-2.5,2.0,2.6],["m_ninja",3.5,-1.4,-.4],["b_astro",W/2-1.2,2.3,-Math.PI/2],["m_fussball",-6.5,2.8,1.2]]; for(const [f,x,z,ry] of kunden){ const n=npc(g,x,z,ry,{fig:f}); if(n){ R.npcs.push(n); R.solid(x,z,.7,.7); } }
    textPlane(g,label("MYNA-BANK","🏦","#1f2340","#ffd36e",768,160),4.2,.9,0,4.6,-D/2+.03,0);
    R.spot("schalter",0,-2.0,()=>L("💰 Einzahlen / Abholen","💰 Deposit / Get money"),()=>bankUI(),2.6); R.spots[R.spots.length-1].auto=true; R.spot("atm",-W/2+1.8,-.5,()=>L("🏧 Kontostand","🏧 Balance"),()=>bankUI("konto"),1.7); R.spot("tresor",0,-D/2+2.7,()=>L("🔒 Tresor anschauen","🔒 Look at the vault"),()=>{ const s=spar(); A.say(s?L(`Im Tresor liegen ${s.b} Taler von dir. Die Bank passt gut darauf auf!`,`There are ${s.b} of your coins in the vault. The bank keeps them safe!`):L("Die Bank passt auf dein Geld auf und gibt dir mehr zurück.","The bank looks after your money and gives you more back.")); },1.8);
    /* Beim Betreten sofort die zwei grossen Knöpfe – ohne zum Schalter laufen */
    R.onEnter=()=>{ updAtm(); setTimeout(()=>{ if(A.S.room===R&&!document.querySelector(".rg-shop.w2")) bankUI("start",true); },350); };
    function updAtm(){ const s=spar(); R.atmScreen.material.map=label(String(A.S.taler+(s?s.b:0)),"🪙","#0b1b3a","#6ef0ff",256,192); R.atmScreen.material.needsUpdate=true; } R.updAtm=updAtm; }
  /* Bank-Fenster: Schalter · Geld einzahlen · Geld abholen · Taler verdienen · Kontostand */
  let padVal="";
  function bankUI(tab,quiet){ const S=A.S; tab=tab||"start"; if(tab==="sparen") tab="einzahlen"; if(tab==="buch") tab="abholen"; const s=spar();
    const head=`<h2>🏦 Myna-Bank<span class="tl">🪙 ${S.taler}</span></h2><div class="note">${L("Nur Spielgeld – Mond-Taler bekommst du mit Wörtern.","Play money only – you earn moon coins with words.")}</div>`;
    const tabs=`<div class="bk-tabs">${[["start","💬",L("Schalter","Counter")],["einzahlen","🐷",L("Geld einzahlen","Deposit")],["abholen","🎁",L("Geld abholen","Get my money")],["holen","🪙",L("Taler verdienen","Earn coins")],["konto","🧾",L("Kontostand","Balance")]].map(([k,e,n])=>`<button data-tab="${k}" class="${tab===k?"on":""}">${e} ${n}</button>`).join("")}</div>`;
    let body="";
    if(tab==="start") body=`<p class="bk-say">🐦 ${esc(L("Willst du Taler einzahlen oder abholen? Drück einen grossen Knopf.","Do you want to deposit coins or get your money? Press a big button."))}</p>
      <div class="bk-main"><button data-tab="einzahlen" class="dep">🐷<b>${L("Geld einzahlen","Deposit")}</b><small>${L("aus 1 werden 2","1 becomes 2")}</small></button><button data-tab="abholen" class="get">🎁<b>${L("Geld abholen","Get my money")}</b><small>${s?(sparReady(s)?L("Fertig – abholen!","Ready – collect!"):L(`Im Tresor: 🪙 ${s.b}`,`In the vault: 🪙 ${s.b}`)):L("Tresor leer","Vault empty")}</small></button></div>
      <div class="bk-big"><button data-tab="holen">🪙<b>${L("Taler verdienen","Earn coins")}</b><small>${L(`${BANK.holen.aufgaben} Aufgaben`,`${BANK.holen.aufgaben} tasks`)}</small></button><button data-tab="konto">🧾<b>${L("Kontostand","Balance")}</b><small>🪙 ${S.taler+(s?s.b:0)}</small></button></div>`;
    else if(tab==="holen") body=`<p class="bk-say">🐦 ${esc(L(`${BANK.holen.aufgaben} Aufgaben: Wort sagen oder Buchstaben antippen. Jede richtige Antwort = ${BANK.holen.talerProAufgabe} Taler über die Theke!`,`${BANK.holen.aufgaben} tasks: say a word or tap a letter. Every right answer = ${BANK.holen.talerProAufgabe} coins over the counter!`))}</p><button class="close bk-go" data-holen style="background:#5ee6c4">▶️ ${L("Los geht's!","Let's go!")}</button>`;
    else if(tab==="einzahlen"){ if(s) body=`<p class="bk-say">🐦 ${esc(L(`Du hast schon ${s.b} Taler im Tresor. Hol sie zuerst ab – dann kannst du wieder einzahlen.`,`You already have ${s.b} coins in the vault. Collect them first – then you can deposit again.`))}</p><button class="close bk-go" data-tab="abholen" style="background:#ffd36e">🎁 ${L("Geld abholen","Get my money")}</button>`;
      else { const f=BANK.sparen.faktor, v=+padVal||0; body=`<p class="bk-say">🐦 ${esc(L(`Tipp ein, wie viele Taler du einzahlen willst, dann drück OK. Du bekommst doppelt zurück, höchstens ${BANK.sparen.maxAuszahlung||1000}.`,`Type how many coins you want to deposit, then press OK. You get double back, at most ${BANK.sparen.maxAuszahlung||1000}.`))}</p>
        <div class="bk-pad"><div class="bk-disp"><span data-disp>🪙 ${padVal||"0"}</span><small data-dispx>${v>0?L(`→ du bekommst ${payout(v)} zurück`,`→ you get ${payout(v)} back`):L(`Du hast ${S.taler} Taler`,`You have ${S.taler} coins`)}</small></div>
        <div class="bk-keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-key="${n}">${n}</button>`).join("")}<button data-key="del" class="del" aria-label="${L("Löschen","Delete")}">⌫</button><button data-key="0">0</button><button data-key="ok" class="ok">OK</button></div></div>
        <div class="bk-nums"><small>${L("Abkürzung:","Shortcut:")}</small>${BANK.sparen.knoepfe.map(n=>`<button data-spar="${n}">${n}</button>`).join("")}</div>`; } }
    else if(tab==="abholen"){ if(!s) body=`<p class="bk-say">🐦 ${esc(L("Im Tresor liegt noch nichts. Zahl zuerst Taler ein – aus 1 werden 2!","The vault is empty. Deposit coins first – 1 becomes 2!"))}</p><button class="close bk-go" data-tab="einzahlen" style="background:#5ee6c4">🐷 ${L("Geld einzahlen","Deposit")}</button>`;
      else { const f=BANK.sparen.faktor, ready=sparReady(s), P=payout(s.b), coins=Math.min(40,Math.ceil(Math.log2(P+1)*3+(ready?6:0)));
        body=`<div class="bk-book"><div><span>${L("Im Tresor","In the vault")}</span><b>🪙 ${s.b}</b></div><div><span>${L("Zinsen","Interest")}</span><b>+ 🪙 ${P-s.b}</b></div><div class="sum"><span>${L("Bekommst du","You get")}</span><b>🪙 ${P}</b></div></div>
        <div class="bk-count ${ready?"ready":""}" data-count>${countTxt(s)}</div><div class="bk-mount">${"🪙".repeat(coins)}</div>
        <button class="close bk-go" data-abholen ${ready?"":"disabled"} style="background:${ready?"#ffd36e":"#ddd"}">🎉 ${L("Abholen","Collect")} 🪙 ${P}</button>`; } }
    else if(tab==="konto"){ const t=s?s.b:0; body=`<div class="bk-book"><div><span>${L("In der Tasche","In your pocket")}</span><b>🪙 ${S.taler}</b></div><div><span>${L("Im Tresor","In the vault")}</span><b>🪙 ${t}</b></div><div class="sum"><span>${L("Gesamt","Total")}</span><b>🪙 ${S.taler+t}</b></div></div>`; }
    const d=ui("w2 bk-ov"+(tab==="start"?" bk-start":""),head+(tab==="start"?"":tabs)+body); d.setAttribute("translate","no");
    on(d,"[data-tab]",b=>{ if(b.dataset.tab==="einzahlen") padVal=""; bankUI(b.dataset.tab); });
    on(d,"[data-holen]",()=>holen());
    on(d,"[data-spar]",b=>{ padVal=String(b.dataset.spar); padShow(d); });
    on(d,"[data-key]",b=>{ const k=b.dataset.key; A.sfx&&A.sfx("tick"); if(k==="del") padVal=padVal.slice(0,-1); else if(k==="ok"){ deposit(+padVal||0); return; } else if(padVal.length<5) padVal=(padVal==="0"?"":padVal)+k; padShow(d); });
    on(d,"[data-abholen]",()=>collect());
    try{ A.releaseInput(); }catch(e){}
    if(quiet&&tab!=="start"){} else if(tab==="start") A.say(L("Willst du Taler einzahlen oder abholen? Drück einen grossen Knopf.","Do you want to deposit coins or get your money? Press a big button."));
    else if(tab==="einzahlen"&&!s) A.say(L("Tipp ein, wie viele Taler du einzahlen willst, dann drück OK.","Type how many coins you want to deposit, then press OK."));
    else if(tab==="abholen"&&s&&!sparReady(s)) A.say(L(`Im Tresor sind ${s.b} Taler. Du bekommst ${payout(s.b)}. Warte noch ein bisschen.`,`There are ${s.b} coins in the vault. You get ${payout(s.b)}. Wait a little longer.`)); }
  function padShow(d){ const v=+padVal||0, f=BANK.sparen.faktor, a=d.querySelector("[data-disp]"), b=d.querySelector("[data-dispx]"); if(a) a.textContent="🪙 "+(padVal||"0");
    if(b) b.textContent=v>0?L(`→ du bekommst ${payout(v)} zurück`,`→ you get ${payout(v)} back`):L(`Du hast ${A.S.taler} Taler`,`You have ${A.S.taler} coins`); }
  /* Einzahlen: genug Taler → in den Tresor (zurück = doppelt); zu wenig → nichts abziehen, freundlicher Hinweis */
  function deposit(n){ const S=A.S; if(spar()){ bankUI("abholen"); return; } n=Math.floor(+n||0);
    if(!(n>0)){ A.say(L("Tipp zuerst eine Zahl ein.","Type a number first.")); A.sfx("bad"); return; }
    if(n>BANK.sparen.max){ A.say(L(`Höchstens ${BANK.sparen.max} Taler auf einmal – das ist die Regel der Bank.`,`At most ${BANK.sparen.max} coins at once – that's the bank's rule.`)); A.sfx("bad"); return; }
    if(n>S.taler){ A.say(L(`Du hast nicht genug Taler. Du hast ${S.taler}.`,`You don't have enough coins. You have ${S.taler}.`)); A.sfx("bad"); const b=document.querySelector(".bk-ov [data-dispx]"); if(b) b.textContent=L(`Du hast nicht genug Taler. Du hast ${S.taler}.`,`You don't have enough coins. You have ${S.taler}.`); return; }
    if(!A.spendTaler(n)) return; setSpar({b:n,day:today(),z0:lernZ(),sec:0}); sparSec=0; padVal=""; A.sfx("good"); const R=ROOMS.bank; R&&R.updAtm&&R.updAtm();
    A.say(L("Super! In einer Minute bekommst du mehr zurück.","Great! In one minute you get more back.")); bankUI("abholen",true); }
  function collect(){ const s=spar(); if(!s||!sparReady(s)) return; const n=payout(s.b); setSpar(null); sparSec=null; A.earnTaler(n,"Bank"); A.celebrate(); coinRain(); A.sfx("win");
    A.say(L(`Juhu! ${n} Taler für dich, ${A.name()||""}!`,`Hooray! ${n} coins for you, ${A.name()||""}!`)); A.trophy&&A.trophy("bank",n>=200?"gold":n>=50?"silber":"bronze"); const R=ROOMS.bank; R&&R.updAtm&&R.updAtm(); bankUI("konto"); }
  function coinRain(){ const R=A.S.room; if(!R) return; const pp=A.player.position, cm=std(0xffd23f,{metalness:.8,roughness:.25,envMap:A.ENV}); for(let i=0;i<40;i++){ const c=new T.Mesh(new T.CylinderGeometry(.16,.16,.04,16),cm); c.position.set(pp.x+rnd(-2,2),rnd(3.5,5.5),pp.z+rnd(-2,2)); c.rotation.x=rnd(0,3); A.scene.add(c); let v=0, t=0;
      A.S.wfx.push(dt=>{ t+=dt; v-=dt*9; c.position.y=Math.max(.03,c.position.y+v*dt); c.rotation.x+=dt*6; if(c.position.y<=.03) v=0; if(t>4){ A.scene.remove(c); return false; } }); } }
  /* Geld holen: 5 gemischte Aufgaben, richtig = +5 Taler über die Theke; falsch = kein Abzug, Myna sagt vor */
  let holenRun=0;
  async function holen(){ closeUI(); const run=++holenRun, gone=()=>run!==holenRun||!A.S.room; const N=BANK.holen.aufgaben, P=BANK.holen.talerProAufgabe; let ok=0;
    for(let i=0;i<N;i++){ if(gone()) return; const letter=i%2===1; let t;
      if(letter){ const w=(A.task()||{text:"Mama"}).text||"Mama"; const ch=String(w).replace(/[^A-Za-zÄÖÜäöü]/g,"").charAt(0).toUpperCase()||"M"; t={text:ch,id:"L-"+ch,letter:true,emoji:"🔤"}; }
      else { t=A.task(); if(!t||t.letter||t.sentence) t={text:L("Mama","Mum"),id:"",letter:false,emoji:"👩"}; }
      A.banner(`🏦 ${L("Aufgabe","Task")} ${i+1}/${N}`,1.6);
      const r=letter?await A.pruef({root:document.body,t,say:x=>A.say(x)}):await A.speakTask(t); if(gone()) return;
      if(r===true){ ok++; lernOk(); A.earnTaler(P,"Bank"); A.sfx("good"); slideCoins(P); A.say(L(`Super, ${A.name()||""}! ${P} Taler für dich!`,`Great, ${A.name()||""}! ${P} coins for you!`)); }
      else { A.say(letter?L(`Das war ${t.text}. Kein Problem – weiter!`,`That was ${t.text}. No problem – next one!`):L(`Das Wort ist ${t.text}. Kein Problem – weiter!`,`The word is ${t.text}. No problem – next one!`)); }
      await new Promise(r=>setTimeout(r,900)); if(gone()) return; }
    const d=ui("w2 bk-ov",`<h2>🏦 ${L("Geschafft!","Done!")}<span class="tl">🪙 ${A.S.taler}</span></h2><p class="bk-say">🐦 ${esc(L(`${ok} von ${N} richtig – ${ok*P} Taler für dich!`,`${ok} of ${N} right – ${ok*P} coins for you!`))}</p><button class="close bk-go" data-weiter style="background:#5ee6c4">🔁 ${L("Weiter (5 neue)","Next (5 more)")}</button><button class="close" data-tab="start">💬 ${L("Zum Schalter","Counter")}</button>`);
    on(d,"[data-weiter]",()=>holen()); on(d,"[data-tab]",()=>bankUI()); const R=ROOMS.bank; R&&R.updAtm&&R.updAtm(); }
  function slideCoins(n){ const R=ROOMS.bank; if(!A.S.room||A.S.room!==R) return; const cm=std(0xffd23f,{metalness:.8,roughness:.25}); for(let i=0;i<n;i++){ const c=new T.Mesh(new T.CylinderGeometry(.12,.12,.03,14),cm); const sx=R.x+rnd(-.4,.4), sz=R.z-3.5; c.position.set(sx,1.25,sz); A.scene.add(c); let t=-i*.08;
      A.S.wfx.push(dt=>{ t+=dt; if(t<0) return; c.position.z=sz+Math.min(1,t*1.6)*1.0; c.rotation.y+=dt*8; if(t>1.6){ A.scene.remove(c); return false; } }); } }
  function lernOk(){ A.store.set("bank.lernZaehler",lernZ()+1); }


  /* ================= AUTOHAUS (begehbar, mit VIP-Bereich) ================= */
  function emojiTex(e,bg){ return canvasTex(128,128,(x,w,h)=>{ if(bg){ x.fillStyle=bg; x.beginPath(); x.arc(64,64,62,0,Math.PI*2); x.fill(); } x.font="92px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(e,64,70); }); }
  function buildCarshopRoom(){ const fl=new T.MeshStandardMaterial({map:tiles("#596070","#4b5262",[8,7]),roughness:.1,metalness:.3,envMap:A.ENV,envMapIntensity:.8});
    const R=makeRoom("carshop",{W:34,D:28,H:6.2,floor:fl,wall:std(0xf4f6fa,{roughness:.7}),trim:0x9aa3b8,lights:[[-12,-8],[-4,-8],[4,-8],[12,-8],[-12,2],[-4,2],[8,2],[-8,9],[8,9]],cam:7.5}); const g=R.g, {W,D}=R;
    const red=std(0xc8102e,{roughness:.85}), gold=std(0xf2c14e,{metalness:.9,roughness:.25,envMap:A.ENV}), alu=std(0xc9ced6,{metalness:.9,roughness:.25,envMap:A.ENV}), dark=std(0x2b3140,{roughness:.4});
    /* VIP-Bereich rechts: roter Teppich, Absperrkordel, Scheinwerfer, Schild */ const vx0=W/2-10.5; box(g,10,.03,D-6,red,vx0+5,.04,-1.5,{noShadow:true});
    for(let i=0;i<8;i++){ const z=-D/2+2+i*3; cylm(g,.08,.1,1,gold,vx0,.5,z,12); sph(g,.12,gold,vx0,1.05,z); if(i<7){ const rope=new T.Mesh(new T.TorusGeometry(1.5,.04,6,20,Math.PI),red); rope.position.set(vx0,1.0,z+1.5); rope.rotation.set(Math.PI,Math.PI/2,0); rope.scale.set(1,.25,1); g.add(rope); } }
    textPlane(g,label("VIP","👑","#c8102e","#ffd36e",512,160),4.2,1.3,vx0+5,4.6,-D/2+.04,0);
    for(let i=0;i<4;i++){ const sp=new T.SpotLight(0xfff0d0,1.1,16,.45,.5,1.4); sp.position.set(vx0+1.5+i*2.4,6,-D/2+5+i*1.5); sp.target.position.set(vx0+1.5+i*2.4,0,-D/2+5+i*1.5); g.add(sp,sp.target); const cone=cylm(g,.2,.35,.5,dark,vx0+1.5+i*2.4,5.9,-D/2+5+i*1.5,14); }
    /* Verkaufstheke mit Verkäufer, Katalog */ box(g,4,1.1,1.2,std(0x2f6fd6,{roughness:.35,metalness:.2}),-W/2+4,.55,D/2-6); box(g,4.2,.08,1.4,alu,-W/2+4,1.14,D/2-6); R.solid(-W/2+4,D/2-6,4,1.2);
    const seller=npc(g,-W/2+4,D/2-7.2,0,{fig:"b_renn",shirt:0x1f2340,pants:0x1f2340}); if(seller) R.npcs.push(seller); textPlane(g,label(L("Autohaus","Car shop"),"🚘","#2f6fd6","#fff",512,128),3,.75,-W/2+4,3.2,D/2-6.7,0);
    for(const [x,z] of [[-W/2+.8,-D/2+.8],[W/2-.8,D/2-.9],[-W/2+.8,D/2-.9]]){ plant(g,x,z,1.3); R.solid(x,z,.9,.9); }
    R.spot("katalog",-W/2+4,D/2-4.6,()=>L("📋 Lack, Felgen & Rennen","📋 Paint, rims & race"),()=>{ A.shopUI("carshop"); },2.0);
    /* Autos: beim Betreten aufgestellt (spart Leistung), Podeste drehen sich, wenn man davor steht */
    const slots=[]; { const cols=6, sx=(vx0-1+W/2)/cols; for(let r=0;r<5;r++) for(let c=0;c<cols;c++) slots.push([-W/2+sx*(c+.5),-D/2+3+r*4.6,false]); for(let r=0;r<5;r++) for(let c=0;c<2;c++) slots.push([vx0+2.6+c*4.8,-D/2+3+r*4.6,true]); }
    R.cars=[]; R.onEnter=()=>{ const V=A.VEH, ks=Object.keys(V).filter(k=>k!=="buggy"&&!V[k].premium); const norm=ks.filter(k=>!V[k].vip).sort((a,b)=>V[a].price-V[b].price), vip=ks.filter(k=>V[k].vip).sort((a,b)=>V[a].price-V[b].price);
      let ni=0, vi=0; for(const [x,z,isV] of slots){ const k=isV?vip[vi++]:norm[ni++]; if(!k) continue; const pod=new T.Group(); pod.position.set(x,0,z); g.add(pod); cylm(pod,1.9,2.0,.22,isV?gold:alu,0,.11,0,40);
        let car=null; try{ const c=A.mkCar(k); car=c.g; A.scene.remove(car); const sc=Math.min(.82,3.6/(V[k].len||4),3.2/(V[k].wid||2)); car.scale.setScalar(sc); car.position.y=.22; car.traverse(o=>{ if(o.isMesh) o.castShadow=false; }); pod.add(car); }catch(e){}
        const own=A.owned().includes(k); const tag=textPlane(pod,label((own?"✅ ":"🪙 ")+(own?L("Deins","Yours"):V[k].price),isV?"👑":"",isV?"#c8102e":"#1f2340","#fff",512,128),1.8,.45,0,.6,2.05,0);
        R.cars.push({k,pod,tag}); R.solid(x,z,3.4,3.6); R.spot("car-"+k,x,z+2.6,()=>(V[k].vip?"👑 ":"👀 ")+V[k].n,()=>carCard(k),1.9); }
      A.say(L(`Willkommen im Autohaus, ${A.name()||""}! Geh zu einem Auto und schau es dir an. Hinten rechts ist der VIP-Bereich!`,`Welcome to the car shop, ${A.name()||""}! Walk up to a car and take a look. The VIP area is at the back on the right!`)); };
    R.onLeave=()=>{ for(const c of R.cars){ g.remove(c.pod); c.pod.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); } R.cars=[]; R.solids.splice(0); R.spots=R.spots.filter(s=>!/^car-/.test(s.id)); R.solid(-W/2+4,D/2-6,4,1.2); for(const [x,z] of [[-W/2+.8,-D/2+.8],[W/2-.8,D/2-.9],[-W/2+.8,D/2-.9]]) R.solid(x,z,.9,.9); };
    R.ticks.push(dt=>{ const pp=A.player.position; for(const c of R.cars){ const near=Math.hypot(pp.x-(R.x+c.pod.position.x),pp.z-(R.z+c.pod.position.z))<4.6; if(near) c.pod.rotation.y+=dt*.6; } });
    function carCard(k){ const V=A.VEH[k], own=A.owned().includes(k), spoken=A.spoken?A.spoken():0, needW=V.free?Math.max(0,V.free-spoken):0, can=V.free?needW===0:A.S.taler>=V.price; const st=n=>"⭐".repeat(Math.max(1,Math.min(5,n)));
      const d=ui("w2 car-ov",`<h2>${V.e} ${esc(V.n)}${V.vip?' <span class="vipb">👑 VIP</span>':""}<span class="tl">🪙 ${A.S.taler}</span></h2><p class="bk-say">${esc(V.d||"")}</p>
        <div class="bk-book"><div><span>${L("Tempo","Speed")}</span><b>${st(Math.round(V.max/6))}</b></div><div><span>${L("Beschleunigung","Acceleration")}</span><b>${st(Math.round(V.acc/5))}</b></div><div><span>${L("Spezial","Special")}</span><b>${[V.fly?"✈️ "+L("fliegt","flies"):"",V.swim?"🌊 "+L("schwimmt","swims"):"",V.float?"☁️ "+L("schwebt","floats"):"",V.off?"⛰️ "+L("Gelände","off-road"):"",V.fx?"✨ "+L("Effekte","effects"):"",V.horn?"🎵 "+L("Melodie-Hupe","melody horn"):""].filter(Boolean).join(" · ")||"–"}</b></div></div>
        ${own?`<button class="close" disabled>✅ ${L("Gehört dir – steht vor dem Autohaus","Yours – parked outside")}</button>`:V.free?(can?`<button class="close bk-go" data-buy style="background:#5ee6c4">🎁 ${L("Gratis holen","Get it free")}</button>`:`<button class="close bk-go bk-miss" data-buy style="background:#ddd">🎤 ${L(`Noch ${needW} Wörter sagen`,`Say ${needW} more words`)}</button>`):buyBtn("data-buy",can,V.price,"🛒 "+L("Kaufen","Buy"))}${own||can?"":`<p class="bk-say">🐦 ${esc(V.free?L(`Sag noch ${needW} Wörter richtig, dann gehört es dir!`,`Say ${needW} more words correctly, then it's yours!`):L(`Dir fehlen noch ${V.price-A.S.taler} Taler. Sag Wörter oder hol Geld in der Bank!`,`You need ${V.price-A.S.taler} more coins. Say words or get money at the bank!`))}</p>`}`);
      /* Nur bei Erfolg: Schild «Deins», Pokal, Fenster zu. Sonst ehrlicher Hinweis */
      on(d,"[data-buy]",()=>{ const ok=A.buyCar(k)===true; if(!ok){ if(V.free) { A.sfx("bad"); A.say(L(`Noch ${Math.max(0,V.free-(A.spoken?A.spoken():0))} Wörter sagen, dann gehört es dir!`,`Say ${Math.max(0,V.free-(A.spoken?A.spoken():0))} more words, then it's yours!`)); } else missHint(Math.max(0,V.price-A.S.taler)); return; }
        closeUI(); const c=R.cars.find(c=>c.k===k); if(c){ c.tag.material.map=label("✅ "+L("Deins","Yours"),V.vip?"👑":"",V.vip?"#c8102e":"#1f2340","#fff",512,128); c.tag.material.needsUpdate=true; } A.trophy&&A.trophy("auto",V.vip?"gold":"bronze"); });
      A.say(V.n+". "+(V.d||"")); } }

  /* ================= MOND-MARKT (begehbar) ================= */
  function buildMarktRoom(){ const fl=new T.MeshStandardMaterial({map:tiles("#fde7f1","#fff7fb",[6,5]),roughness:.3});
    const R=makeRoom("sweets",{W:18,D:15,H:4.6,floor:fl,wall:std(0xfff0f6,{roughness:.9}),trim:0xff9ad5,lights:[[-5,-3],[0,-3],[5,-3],[0,3]],cam:6}); const g=R.g, {W,D}=R;
    const shelfM=new T.MeshStandardMaterial({map:wood("#d9a066","#9a6a3a",[2,1]),roughness:.6}), F=A.FOODS();
    const shelf=(x,z,items,title,col)=>{ box(g,6.4,.12,1.1,shelfM,x,.9,z); box(g,6.4,.12,1.1,shelfM,x,1.7,z); box(g,6.4,2.2,.1,shelfM,x,1.1,z-.5); for(const s of [-1,1]) box(g,.12,2.2,1.1,shelfM,x+s*3.2,1.1,z);
      textPlane(g,label(title,"",col,"#fff",512,110),3,.62,x,2.55,z-.44,0); R.solid(x,z,6.5,1.2);
      items.forEach((it,i)=>{ const ix=x-2.6+(i%4)*1.75, iy=i<4?.96:1.76; const crate=box(g,1.2,.3,.8,std(it.good?0x8fcf6a:0xff9ad5,{roughness:.7}),ix,iy+.15,z); const sp=new T.Sprite(new T.SpriteMaterial({map:emojiTex(it.e)})); sp.position.set(ix,iy+.48,z+.3); sp.scale.set(.56,.56,.56); g.add(sp);
        const k=F.indexOf(it); R.spot("food-"+k,ix,z+1.4,()=>`${it.e} ${it.n} · 🪙 ${it.p}`,()=>foodCard(it),.95); }); };
    const healthy=F.filter(f=>f.good), sweets=F.filter(f=>!f.good); shelf(-4.4,-D/2+1.4,healthy.slice(0,8),L("Gesund & stark","Healthy & strong"),"#2fb84a"); shelf(4.4,-D/2+1.4,sweets.slice(0,8),L("Süsses","Sweets"),"#ff5fa2");
    if(healthy.length>8||sweets.length>8) shelf(0,-.6,healthy.slice(8).concat(sweets.slice(8)).slice(0,8),L("Mehr","More"),"#9b5de5");
    box(g,3,1.05,1,std(0xff9ad5,{roughness:.4}),W/2-3,.52,D/2-4); box(g,3.1,.06,1.1,std(0xffffff,{roughness:.2}),W/2-3,1.07,D/2-4); R.solid(W/2-3,D/2-4,3,1);
    const cash=npc(g,W/2-3,D/2-5.2,0,{fig:"m_fussball",shirt:0xff5fa2}); if(cash) R.npcs.push(cash); textPlane(g,label("Mond-Markt","🍎","#ff5fa2","#fff",512,128),2.6,.65,W/2-3,2.8,D/2-4.6,0);
    for(const [x,z] of [[-W/2+.8,D/2-.9],[W/2-.8,-D/2+.9]]){ plant(g,x,z,1.1); R.solid(x,z,.8,.8); }
    const kunde=npc(g,-2,2,2.4,{fig:"b_astro"}); if(kunde){ R.npcs.push(kunde); R.solid(-2,2,.7,.7); }
    R.onEnter=()=>A.say(L("Willkommen im Mond-Markt! Obst und Gemüse machen stark! Geh zu einem Regal.","Welcome to the moon market! Fruit and veg make you strong! Walk up to a shelf."));
    function foodCard(it){ const can=A.S.taler>=it.p; const d=ui("w2 food-ov",`<h2>${it.e} ${esc(it.n)}<span class="tl">🪙 ${A.S.taler}</span></h2><p class="bk-say">${esc(it.t||"")}${it.heal?" · +1 ⭐":""}</p>${buyBtn("data-eat",can,it.p,"😋 "+L("Kaufen & essen","Buy & eat"))}`);
      on(d,"[data-eat]",()=>{ if(A.S.taler<it.p){ missHint(it.p-A.S.taler); return; } if(A.eat(it)){ closeUI(); } }); A.say(it.n+". "+(it.t||"")); } }

  /* ================= MINI-SPIEL-RAHMEN (Stadion/Strasse als eigener Ort, Figur spielt mit) ================= */
  function overlay(cls,html){ const d=document.createElement("div"); d.className="w2-hud "+cls; d.innerHTML=html; A.root.append(d); return d; }
  function startMini(R,opts){ const S=A.S; if(S.room||busy) return false; busy=true; if(S.drive) A.exitCar(); A.releaseInput();
    fade(()=>{ S.roomBack={x:A.player.position.x,z:A.player.position.z+2.5,yaw:S.yaw}; S.room=R; R.g.visible=true; if(A.scene.fog){ R.fogFar=A.scene.fog.far; R.fogNear=A.scene.fog.near; A.scene.fog.far=1e4; A.scene.fog.near=9e3; }
      S.mini={cam:{pos:new T.Vector3(),look:new T.Vector3()}}; S.camSnap=true; A.root.classList.add("w2mini"); busy=false; opts.start(); }); return true; }
  function endMini(){ const S=A.S; S.mini=null; A.root.classList.remove("w2mini"); A.S.paused=false; leave(); A.root.querySelectorAll(".w2-hud").forEach(e=>e.remove()); }
  /* Wörter aus dem Lernplan (aktuelle Stufe; gratis: die 10 Gratis-Wörter) */
  function words(n,maxLen){ const out=[]; for(let i=0;i<n*4&&out.length<n;i++){ const t=A.task(); if(!t||t.letter||t.sentence) continue; const w=String(t.text).replace(/[^A-Za-zÄÖÜäöüß]/g,""); if(w.length<2||w.length>(maxLen||7)||out.some(o=>o.text===w)) continue; out.push({text:w,id:t.id,emoji:t.emoji||"⭐"}); }
    const fb=EN()?[["Dog","🐶"],["Sun","☀️"],["Cat","🐱"],["Ball","⚽"],["Fish","🐟"],["Moon","🌙"]]:[["Hund","🐶"],["Sonne","☀️"],["Katze","🐱"],["Ball","⚽"],["Fisch","🐟"],["Mond","🌙"]]; while(out.length<n){ const [w,e]=fb[out.length%fb.length]; out.push({text:w,id:"",emoji:e}); } return out; }
  const units=w=>window.Laut?Laut.units(w):[...String(w).toUpperCase()].map((c,i)=>({s:i,e:i,k:c}));
  const LETTERS_DE="ABDEFGHIKLMNOPRSTUWZ", LETTERS_EN="ABCDEFGHIKLMNOPRSTUW";
  function distract(k,n){ const pool=(EN()?LETTERS_EN:LETTERS_DE).split("").filter(c=>c!==k&&c!==k[0]); const o=[]; while(o.length<n){ const c=pool[Math.floor(Math.random()*pool.length)]; if(!o.includes(c)) o.push(c); } return o; }
  const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  function wordHUD(d,w,idx){ const us=units(w.text); d.querySelector(".mw-word").innerHTML=`<b>${w.emoji}</b>`+us.map((u,i)=>`<span class="${i<idx?"got":i===idx?"next":""}">${w.text.slice(u.s,u.e+1).toLowerCase().replace(/^./,c=>u.s===0?c.toUpperCase():c)}</span>`).join(""); }

  /* ================= FUSSBALL: Buchstaben-Elfmeter mit Torwart (Idee Adam) ================= */
  function buildFussballPlatz(){ const x=-30, z=-16, g=new T.Group(); g.position.set(x,0,z); A.scene.add(g);
    const grass=new T.MeshStandardMaterial({map:canvasTex(256,256,(c,w,h)=>{ for(let i=0;i<8;i++){ c.fillStyle=i%2?"#3fae4a":"#4cbb56"; c.fillRect(0,i*32,w,32); } },[1,1]),roughness:.9}); const pf=new T.Mesh(new T.PlaneGeometry(18,12),grass); pf.rotation.x=-Math.PI/2; pf.position.y=.03; pf.receiveShadow=true; g.add(pf);
    const white=std(0xffffff,{roughness:.4}); for(const [w,d,px,pz] of [[18,.12,0,-6],[18,.12,0,6],[.12,12,-9,0],[.12,12,9,0],[.12,12,0,0]]) box(g,w,.02,d,white,px,.05,pz,{noShadow:true});
    const goal=(gz,ry)=>{ const gg=new T.Group(); gg.position.set(0,0,gz); gg.rotation.y=ry; g.add(gg); for(const sx of [-1.8,1.8]) cylm(gg,.07,.07,1.8,white,sx,.9,0,10); const cb=cylm(gg,.07,.07,3.7,white,0,1.8,0,10); cb.rotation.z=Math.PI/2; const net=new T.Mesh(new T.PlaneGeometry(3.6,1.8),new T.MeshBasicMaterial({map:netTex(),transparent:true,side:T.DoubleSide})); net.position.set(0,.9,-.8); gg.add(net); };
    goal(-5.8,0); goal(5.8,Math.PI); textPlane(g,label("Fussball","⚽","#2fb84a","#fff",512,128),3.2,.8,0,2.8,6.6,Math.PI).rotation.y=0;
    const st=cylm(g,.06,.06,2.6,std(0x8a8a8a),-1.8,1.3,6.6,8); EXT.fussball={doorX:x,doorZ:z+5};
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); }
  function netTex(){ return canvasTex(256,128,(c,w,h)=>{ c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=2; for(let i=0;i<=w;i+=12){ c.beginPath(); c.moveTo(i,0); c.lineTo(i,h); c.stroke(); } for(let j=0;j<=h;j+=12){ c.beginPath(); c.moveTo(0,j); c.lineTo(w,j); c.stroke(); } }); }
  function ballTex(){ return canvasTex(256,128,(c,w,h)=>{ c.fillStyle="#fff"; c.fillRect(0,0,w,h); c.fillStyle="#1d1d2b"; for(let i=0;i<8;i++) for(let j=0;j<3;j++){ const cx=i*32+(j%2)*16+8, cy=20+j*44; c.beginPath(); for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; c.lineTo(cx+Math.cos(a)*9,cy+Math.sin(a)*9); } c.fill(); } }); }
  let FB=null;
  function buildStadion(){ const grass=new T.MeshStandardMaterial({map:canvasTex(256,256,(c,w,h)=>{ for(let i=0;i<8;i++){ c.fillStyle=i%2?"#3a9e45":"#47b052"; c.fillRect(0,i*32,w,32); } },[3,3]),roughness:.85});
    const R=makeRoom("stadion",{W:40,D:34,H:30,floor:grass,wall:std(0x2c3550,{roughness:.9}),lights:[[-12,-8],[12,-8],[0,8]],cam:9}); const g=R.g;
    g.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.type==="PlaneGeometry"&&o.position.y>25).forEach(o=>o.visible=false); // offener Himmel
    const white=std(0xffffff,{roughness:.4}); for(const [w,d,px,pz] of [[16,.14,0,-5.2],[.14,4.5,-8,-3],[.14,4.5,8,-3],[16,.14,0,-.8]]) box(g,w,.02,d,white,px,.05,pz,{noShadow:true}); const sp=new T.Mesh(new T.CircleGeometry(.18,16),new T.MeshBasicMaterial({color:0xffffff})); sp.rotation.x=-Math.PI/2; sp.position.set(0,.05,4); g.add(sp);
    /* Tor mit Netz */ const gg=new T.Group(); gg.position.set(0,0,-5.2); g.add(gg); for(const sx of [-3.66,3.66]) cylm(gg,.1,.1,2.44,white,sx,1.22,0,12); const cb=cylm(gg,.1,.1,7.5,white,0,2.44,0,12); cb.rotation.z=Math.PI/2;
    const nm=new T.MeshBasicMaterial({map:netTex(),transparent:true,side:T.DoubleSide,depthWrite:false}); const back=new T.Mesh(new T.PlaneGeometry(7.32,2.44),nm); back.position.set(0,1.22,-1.6); gg.add(back); const top=new T.Mesh(new T.PlaneGeometry(7.32,1.6),nm); top.rotation.x=Math.PI/2; top.position.set(0,2.44,-.8); gg.add(top); for(const sx of [-3.66,3.66]){ const sd=new T.Mesh(new T.PlaneGeometry(1.6,2.44),nm); sd.rotation.y=Math.PI/2; sd.position.set(sx,1.22,-.8); gg.add(sd); }
    R.net=back; R.goal=gg;
    /* Publikum: viele kleine fröhliche Figuren auf Tribünen (winken) */ const seats=std(0x2f6fd6,{roughness:.6}), seat2=std(0xd7263d,{roughness:.6}); const fans=[]; const cols=[0xff4d6d,0xffd23f,0x2fb84a,0x5ee6c4,0x9b5de5,0xff9f1c,0xffffff,0x2f6fd6];
    for(const [cx,cz,ry,len] of [[0,-14,0,30],[-17,-2,Math.PI/2,20],[17,-2,-Math.PI/2,20]]){ const tg=new T.Group(); tg.position.set(cx,0,cz); tg.rotation.y=ry; g.add(tg); for(let r=0;r<6;r++){ box(tg,len,.5,1.1,r%2?seats:seat2,0,.25+r*.6,-r*1.1); for(let k=0;k<len/1.1;k++){ if(Math.random()<.25) continue; const f=new T.Group(); f.position.set(-len/2+.55+k*1.1,.5+r*.6,-r*1.1-.1); const c=cols[Math.floor(Math.random()*cols.length)]; const b=new T.Mesh(new T.CylinderGeometry(.2,.24,.55,8),std(c)); b.position.y=.3; f.add(b); const h=new T.Mesh(new T.SphereGeometry(.17,10,8),std([0xf8d0b0,0xd9a77a,0x8d5a3a,0xf0c8a0][Math.floor(Math.random()*4)])); h.position.y=.72; f.add(h); const arm=new T.Mesh(new T.BoxGeometry(.08,.4,.08),std(c)); arm.position.set(.22,.7,0); f.add(arm); f.userData={arm,ph:Math.random()*6}; tg.add(f); fans.push(f); } } }
    R.fans=fans; for(const [x,z] of [[-18,-15],[18,-15]]){ cylm(g,.3,.35,22,std(0x8a8f99,{metalness:.6}),x,11,z,10); box(g,4,2.4,.5,std(0xfffbe8,{emissive:0xfff2c0,emissiveIntensity:.8}),x,22,z); }
    const board=textPlane(g,label("0 : 0","⚽","#1f2340","#ffd36e",512,128),6,1.5,0,9,-14.6,0); R.board=board;
    /* Torwart: freundlich, mit Mütze und grossen Handschuhen */ const k=npc(g,0,-4.6,0,{fig:"b_ninja",shirt:0xffd23f,pants:0x1f2340,acc:0xff4d6d}); R.keeper=k; if(k) R.npcs.push(k);
    const ball=new T.Mesh(new T.SphereGeometry(.24,24,16),new T.MeshStandardMaterial({map:ballTex(),roughness:.45})); ball.castShadow=true; g.add(ball); R.ball=ball;
    R.ticks.push(dt=>{ const t=performance.now()/1000; for(const f of fans){ f.userData.arm.rotation.z=(R.cheer>0?Math.sin(t*14+f.userData.ph)*1.2:Math.sin(t*2+f.userData.ph)*.2)-.2; f.position.y+=((R.cheer>0?Math.abs(Math.sin(t*10+f.userData.ph))*.25:0)-((f.position.y%.6+.6)%.6-.5))*0; } if(R.cheer>0) R.cheer-=dt; });
    R.spots=[]; FB=R; return R; }
  function startFussball(){ const R=FB||buildStadion(); const zwei=false; startMini(R,{start:()=>fbGame(R)}); }
  async function fbGame(R){ const S=A.S, pp=A.player.position, cam=S.mini.cam; const ox=R.x, oz=R.z; pp.set(ox,0,oz+4.6); S.faceYaw=Math.PI; S.yaw=0; A.resetMove();
    cam.pos.set(ox,2.6,oz+10.5); cam.look.set(ox,1.3,oz-5); R.ball.position.set(ox-R.x,.24,4); const keeper=R.keeper;
    const stufe=(+A.store.get("fb.stufe",1)||1), nOpt=stufe>=2?4:3; const W=words(5,6); let goals=0, shots=0, firstTry=0, coins=0; R.board.material.map=label("0 : 0","⚽","#1f2340","#ffd36e",512,128);
    const hud=overlay("fb-hud",`<div class="mw-word"></div><div class="mw-score">⚽ <b class="g">0</b> · 🪙 <b class="c">0</b> · ${L("Wort","Word")} <b class="n">1</b>/5</div><div class="fb-tgts"></div><button class="mw-x">✕</button>`);
    let quit=false; hud.querySelector(".mw-x").onpointerdown=e=>{ e.stopPropagation(); quit=true; };
    const proj=(v)=>{ const p=v.clone().project(A.camera); const r=A.root.getBoundingClientRect(); return {x:(p.x+1)/2*r.width,y:(1-p.y)/2*r.height}; };
    A.say(L(`Elfmeter! Schiess den Ball auf den richtigen Buchstaben!`,`Penalty! Shoot the ball at the right letter!`)); await wait(1800);
    for(let wi=0;wi<W.length&&!quit;wi++){ const w=W[wi]; const us=units(w.text); hud.querySelector(".n").textContent=wi+1; A.say(w.text+"!"); await wait(900);
      for(let ui=0;ui<us.length&&!quit;ui++){ wordHUD(hud,w,ui); const k=us[ui].k, opts=shuffle([k,...distract(k,nOpt-1)]); let miss=0, done=false;
        /* Buchstaben-Tafeln im Tor (zufällig verteilt) */ const pos=shuffle([[-2.6,.7],[0,1.7],[2.6,.7],[-1.3,1.8],[1.3,.6],[2.6,1.8],[-2.6,1.8]]).slice(0,nOpt); const boards=opts.map((c,i)=>{ const m=textPlane(R.goal,label(c.length>1?c[0]+c.slice(1).toLowerCase():c,"",["#ff4d6d","#2f6fd6","#2fb84a","#9b5de5"][i%4],"#fff",256,256),.9,.9,pos[i][0],pos[i][1],.15,0); m.userData.c=c; return m; });
        A.say(L("Wo ist das ","Where is the ")+A.lsay(k)+"?");
        while(!done&&!quit){ const tg=hud.querySelector(".fb-tgts"); tg.innerHTML=""; boards.forEach((m,i)=>{ const wp=new T.Vector3(); m.getWorldPosition(wp); const p=proj(wp); const b=document.createElement("button"); b.className="fb-t"+(miss>=2&&m.userData.c===k?" hint":""); b.style.left=p.x+"px"; b.style.top=p.y+"px"; b.textContent=" "; b.dataset.i=i; tg.append(b); });
          const pick=await new Promise(res=>{ tg.querySelectorAll(".fb-t").forEach(b=>b.onpointerdown=e=>{ e.stopPropagation(); res(+b.dataset.i); }); const iv=setInterval(()=>{ if(quit){ clearInterval(iv); res(-1); } },200); });
          if(pick<0) break; tg.innerHTML=""; const m=boards[pick], ok=m.userData.c===k; shots++;
          await shoot(R,m,ok); if(ok){ goals++; coins+=5; if(miss===0) firstTry++; A.earnTaler(5,"Fussball"); R.cheer=2.2; A.sfx("win"); A.cheer&&A.cheer(); hud.querySelector(".g").textContent=goals; hud.querySelector(".c").textContent=coins; R.board.material.map=label(goals+" : "+(shots-goals),"⚽","#1f2340","#ffd36e",512,128); R.board.material.needsUpdate=true; A.say(L("Tor! ","Goal! ")+A.lsay(k)+"!"); done=true; await wait(900); }
          else { miss++; A.sfx("tick"); A.say(L("Gehalten! Hör nochmal: ","Saved! Listen again: ")+A.lsay(k)+"."); await wait(1200); } R.ball.position.set(0,.24,4); }
        boards.forEach(m=>R.goal.remove(m)); }
      if(quit) break; wordHUD(hud,w,us.length);
      /* Wort fertig → ganzes Wort sagen → +15 */ A.say(L("Super! Jetzt sag das ganze Wort!","Great! Now say the whole word!")); await wait(1400); const r=await A.speakTask({text:w.text,id:w.id,letter:false,emoji:w.emoji});
      if(r===true){ coins+=15; A.earnTaler(15,"Fussball"); R.cheer=2.5; A.sfx("win"); A.say(L(`${w.text}! Plus 15 Taler!`,`${w.text}! Plus 15 coins!`)); } else A.say(L(`Das Wort ist ${w.text}. Gut probiert!`,`The word is ${w.text}. Good try!`)); hud.querySelector(".c").textContent=coins; await wait(1500); }
    /* Anzeigetafel + Pokal */ const rate=shots?firstTry/Math.max(1,goals):0, stufeP=goals>=W.length*2&&rate>=.9?"gold":rate>=.6?"silber":"bronze";
    if(!quit&&goals>0){ A.trophy&&A.trophy("fussball",stufeP); if(rate>=.8&&stufe<2) A.store.set("fb.stufe",2); }
    hud.querySelector(".fb-tgts").innerHTML=`<div class="mw-end"><h2>⚽ ${L("Abpfiff!","Full time!")}</h2><p>${L("Tore","Goals")}: <b>${goals}</b> · 🪙 <b>${coins}</b></p><button class="mw-ok">👍 ${L("Zurück","Back")}</button></div>`; A.say(L(`Abpfiff! ${goals} Tore und ${coins} Taler!`,`Full time! ${goals} goals and ${coins} coins!`));
    await new Promise(res=>{ const b=hud.querySelector(".mw-ok"); b.onpointerdown=e=>{ e.stopPropagation(); res(); }; setTimeout(res,quit?10:20000); }); endMini(); }
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  /* Schuss: Figur läuft an, Ball fliegt; richtig = Torwart springt in die falsche Ecke, Netz beult; falsch = lustige Parade */
  function shoot(R,m,ok){ return new Promise(res=>{ const ball=R.ball, kp=R.keeper&&R.keeper.g; const wp=new T.Vector3(); m.getWorldPosition(wp); R.g.worldToLocal(wp); const from=new T.Vector3(0,.24,4), to=new T.Vector3(wp.x,wp.y,ok?wp.z-.7:wp.z+.45);
    const KZ=-4.6, kTo=ok?(wp.x>0.3?-2.4:wp.x<-0.3?2.4:(Math.random()<.5?-2.4:2.4)):wp.x, kyTo=ok?.3:Math.max(0,wp.y-1.1); let t=0, phase=0; A.sfx("tick"); A.cheer&&A.cheer();
    const fx=dt=>{ t+=dt; if(phase===0){ const k=Math.min(1,t/.6); ball.position.lerpVectors(from,to,k); ball.position.y+=Math.sin(k*Math.PI)*.8; ball.rotation.x-=dt*18;
        if(kp){ const kk=Math.min(1,Math.max(0,(t-.1)/.4)); kp.position.set(kTo*kk,kyTo*Math.sin(kk*Math.PI/2),KZ); kp.rotation.z=-kTo*.32*kk; }
        if(k>=1){ phase=1; t=0; if(ok){ R.net.position.z=-1.85; } } return; }
      /* danach: Netz federt zurück bzw. Ball prallt lustig vom Torwart ab */ if(ok){ R.net.position.z=-1.6-.25*Math.max(0,1-t*2.5); ball.position.y=Math.max(.24,ball.position.y-dt*3); }
      else { ball.position.z+=dt*3; ball.position.y=Math.max(.24,ball.position.y+(1.2-t*4)*dt*3); ball.rotation.z+=dt*12; }
      if(t>.7){ R.net.position.z=-1.6; if(kp){ kp.position.set(0,0,KZ); kp.rotation.z=0; } res(); return false; } };
    A.S.wfx.push(fx); }); }

  /* ================= TIER-DUELL: Wer sagt es zuerst? ================= */
  let DU=null, DCFG=null; const dcfg=async()=>{ if(DCFG) return DCFG; try{ DCFG=await fetch("config/duell.json").then(r=>r.json()); }catch(e){ DCFG={pakete:[],felder:10,sekundenProBild:8,mynaAntwortSek:[3,6],taler:{sieger:20,zweiter:10}}; } return DCFG; };
  function buildDuellSchild(){ const x=12, z=-26, g=new T.Group(); g.position.set(x,0,z); A.scene.add(g); box(g,4.4,.3,3,std(0x2b3140),0,.15,0); cylm(g,.12,.12,3.2,std(0x8a8f99,{metalness:.6}),-1.8,1.6,0,10); cylm(g,.12,.12,3.2,std(0x8a8f99,{metalness:.6}),1.8,1.6,0,10);
    const scr=textPlane(g,label(L("Tier-Duell","Animal duel"),"🐶","#9b5de5","#fff",640,160),4,1,0,3.3,.05,0); scr.rotation.y=Math.PI; const back=textPlane(g,label(L("Tier-Duell","Animal duel"),"🐶","#9b5de5","#fff",640,160),4,1,0,3.3,-.05,0); for(let i=0;i<6;i++) sph(g,.12,std([0xffd23f,0xff4d6d,0x5ee6c4][i%3],{emissive:[0xffd23f,0xff4d6d,0x5ee6c4][i%3],emissiveIntensity:.8}),-1.8+i*.72,3.95,.1);
    A.solidBox(x-2.2,x+2.2,z-1.5,z+1.5,4); }
  function buildStudio(){ const fl=new T.MeshStandardMaterial({map:tiles("#23285a","#2b3170",[6,5]),roughness:.15,metalness:.4,envMap:A.ENV});
    const R=makeRoom("duell",{W:24,D:18,H:8,floor:fl,wall:std(0x1f2340,{roughness:.8}),lights:[[-6,-2],[6,-2],[0,4]],cam:8}); const g=R.g;
    const scrC=document.createElement("canvas"); scrC.width=512; scrC.height=320; const scrT=new T.CanvasTexture(scrC); const scr=new T.Mesh(new T.PlaneGeometry(8,5),new T.MeshBasicMaterial({map:scrT})); scr.position.set(0,4.2,-8.85); g.add(scr); box(g,8.5,5.5,.2,std(0x111216),0,4.2,-8.98); R.scrC=scrC; R.scrT=scrT;
    for(let i=0;i<14;i++){ const c=[0xff4d6d,0xffd23f,0x5ee6c4,0x9b5de5][i%4]; sph(g,.16,std(c,{emissive:c,emissiveIntensity:.9}),-4.2+i*.65,7.1,-8.8); }
    /* zwei Bahnen mit 10 Feldern */ R.tiles=[[],[]]; for(let row=0;row<2;row++) for(let i=0;i<=10;i++){ const c=i===10?0xffd23f:row?0xff9ad5:0x5ee6c4; const t=box(g,1.2,.16,1.3,std(c,{roughness:.4,emissive:c,emissiveIntensity:.15}),-6.5+i*1.3,.08,row?2.8:.6); R.tiles[row].push(t); }
    textPlane(g,label("🏁","", "#ffd23f","#1f2340",128,128),1,1,6.6,1.6,-.4,0);
    for(const [x,z] of [[-11,-8],[11,-8]]){ const sp=new T.SpotLight(0xffffff,1.2,20,.5,.5,1.5); sp.position.set(x,7.5,z+2); sp.target.position.set(0,0,1.5); g.add(sp,sp.target); }
    R.spots=[]; DU=R; return R; }
  function drawScreen(R,item,pack,txt){ const c=R.scrC, x=c.getContext("2d"); const gr=x.createLinearGradient(0,0,0,320); gr.addColorStop(0,"#2b3170"); gr.addColorStop(1,"#1a1f4a"); x.fillStyle=gr; x.fillRect(0,0,512,320);
    if(item&&item.flagge){ const im=new Image(); im.onload=()=>{ x.drawImage(im,96,40,320,214); R.scrT.needsUpdate=true; }; im.src="vendor/flags/"+item.flagge+".svg"; }
    else if(item){ x.font="210px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(item.e,256,150); }
    if(txt){ x.fillStyle="#ffd36e"; x.font="900 42px Nunito, Arial"; x.textAlign="center"; x.fillText(txt,256,295); } R.scrT.needsUpdate=true; }
  function birdToken(){ const g=new T.Group(); const body=sph(g,.45,std(0x1f2340,{roughness:.4}),0,.6,0); body.scale.set(1,1,1.2); sph(g,.32,std(0x1f2340),0,1.15,.25); const patch=sph(g,.12,std(0xffb703),0,1.12,.48); patch.scale.set(.6,1,.5);
    sph(g,.08,std(0xffffff),.14,1.25,.48); sph(g,.08,std(0xffffff),-.14,1.25,.48); const bk=new T.Mesh(new T.ConeGeometry(.1,.3,10),std(0xfb8500)); bk.rotation.x=Math.PI/2; bk.position.set(0,1.1,.62); g.add(bk); return g; }
  async function startDuell(){ const C=await dcfg(); const R=DU||buildStudio();
    /* Auswahl: Paket und Gegner */ const d=ui("w2 du-ov",`<h2>🐶 ${L("Tier-Duell – wer sagt es zuerst?","Animal duel – who says it first?")}</h2><p class="bk-say">${L("Wähle ein Paket:","Choose a pack:")}</p><div class="bk-big">${C.pakete.map((p,i)=>`<button data-p="${i}" class="${i===0?"on":""}">${p.e}<b>${esc(EN()?p.en:p.de)}</b><small>30 ${L("Bilder","pictures")}</small></button>`).join("")}</div>
      <p class="bk-say">${L("Gegen wen?","Against whom?")}</p><div class="bk-big"><button data-g="myna">🐦<b>${L("Gegen Myna","Against Myna")}</b></button><button data-g="zwei">👫<b>${L("Zu zweit (ein Gerät)","Two players (one device)")}</b><small>${L("Tipp-Duell","Tap duel")}</small></button></div>`);
    let pi=0; on(d,"[data-p]",b=>{ pi=+b.dataset.p; d.querySelectorAll("[data-p]").forEach(x=>x.classList.toggle("on",x===b)); });
    on(d,"[data-g]",b=>{ const mode=b.dataset.g; closeUI(); startMini(R,{start:()=>duGame(R,C,C.pakete[pi],mode)}); }); A.say(L("Tier-Duell! Wähle ein Paket und gegen wen du spielst.","Animal duel! Choose a pack and who you play against.")); }
  async function duGame(R,C,pack,mode){ const S=A.S, pp=A.player.position, cam=S.mini.cam; pp.set(R.x-10,0,R.z+7); cam.pos.set(R.x,5.6,R.z+12); cam.look.set(R.x,2.2,R.z-2);
    const tok=[]; try{ const f=A.Figur.build(T,A.figCfg()); f.g.scale.setScalar(.95); R.g.add(f.g); tok.push(f.g); }catch(e){ tok.push(birdToken()); R.g.add(tok[0]); }
    if(mode==="zwei"){ try{ const f2=A.Figur.build(T,{fig:"m_fussball"}); f2.g.scale.setScalar(.95); R.g.add(f2.g); tok.push(f2.g); }catch(e){ const b=birdToken(); R.g.add(b); tok.push(b); } } else { const b=birdToken(); b.scale.setScalar(1.3); R.g.add(b); tok.push(b); }
    const pos=[0,0], place=()=>{ for(let k=0;k<2;k++){ const t=R.tiles[k][Math.min(10,pos[k])]; tok[k].position.set(t.position.x,.16,t.position.z); } }; place();
    const names=[A.name()||L("Du","You"),mode==="zwei"?L("Spieler 2","Player 2"):"Myna"]; const items=shuffle(pack.bilder); let ii=0, quit=false;
    const word=it=>EN()?it.en:it.de;
    const hud=overlay("du-hud",`<div class="mw-score"><span style="color:#5ee6c4">● ${esc(names[0])}: <b class="p0">0</b></span> · <span style="color:#ff9ad5">● ${esc(names[1])}: <b class="p1">0</b></span> / ${C.felder}</div><div class="du-bar"><i></i></div><div class="du-tap"></div><button class="mw-x">✕</button>`);
    hud.querySelector(".mw-x").onpointerdown=e=>{ e.stopPropagation(); quit=true; };
    drawScreen(R,null,pack,L("Achtung …","Ready …")); A.say(mode==="zwei"?L("Tipp-Duell! Wer zuerst das richtige Wort antippt, fährt vor.","Tap duel! Whoever taps the right word first moves ahead."):L("Wer sagt es zuerst? Sag schnell, was du siehst!","Who says it first? Quickly say what you see!")); await wait(2600);
    while(!quit&&pos[0]<C.felder&&pos[1]<C.felder){ const it=items[ii++%items.length]; drawScreen(R,it,pack,""); const t={text:word(it),id:"",letter:false,emoji:it.e||"🏳️"}; const T0=performance.now(), LIM=(C.sekundenProBild||8)*1000; let winner=-1;
      const bar=hud.querySelector(".du-bar i"); const barIv=setInterval(()=>{ bar.style.width=Math.max(0,100-(performance.now()-T0)/LIM*100)+"%"; },100);
      if(mode==="zwei"||!A.micOk()){ /* Tipp-Duell bzw. ohne Mikrofon: richtiges Wort antippen */ const others=shuffle(pack.bilder.filter(x=>x!==it)).slice(0,2).map(word); const sides=mode==="zwei"?[0,1]:[0];
        const tap=hud.querySelector(".du-tap"); tap.className="du-tap"+(mode==="zwei"?" two":""); tap.innerHTML=sides.map(k=>`<div class="du-side s${k}">${shuffle([word(it),...others]).map(w=>`<button data-k="${k}" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div>`).join("");
        const lock=[false,false]; winner=await new Promise(res=>{ let done=false; const fin=v=>{ if(done) return; done=true; res(v); };
          tap.querySelectorAll("button").forEach(b=>b.onpointerdown=e=>{ e.stopPropagation(); const k=+b.dataset.k; if(lock[k]) return; if(b.dataset.w===word(it)){ b.classList.add("ok"); fin(k); } else { lock[k]=true; b.classList.add("no"); A.sfx("bad"); if(sides.every(s=>lock[s])) fin(-1); } });
          if(mode!=="zwei"){ const [a,b]=C.mynaAntwortSek||[3,6]; const mt=(a+Math.random()*(b-a))*1000+1500; setTimeout(()=>fin(Math.random()<.85?1:-1),Math.min(mt,LIM)); }
          setTimeout(()=>fin(-1),LIM); const iv=setInterval(()=>{ if(quit){ clearInterval(iv); fin(-2); } },200); }); tap.innerHTML=""; }
      else { /* Sprechen gegen Myna: Myna antwortet nach 3–6 s (manchmal weiss sie es nicht) */ winner=await new Promise(res=>{ let done=false; const fin=v=>{ if(done) return; done=true; res(v); };
          const [a,b]=C.mynaAntwortSek||[3,6]; const mt=(a+Math.random()*(b-a))*1000; const mynaKnows=Math.random()<.8; if(mynaKnows) setTimeout(()=>fin(1),mt);
          (async()=>{ while(!done&&performance.now()-T0<LIM){ const r=await A.hear(t,Math.max(1200,LIM-(performance.now()-T0))); if(done) return; if(A.talkOk(t,r.alts)) return fin(0); if(r.err==="not-allowed"||r.err==="service-not-allowed") return fin(-1); } fin(-1); })();
          setTimeout(()=>fin(-1),LIM+300); const iv=setInterval(()=>{ if(quit){ clearInterval(iv); fin(-2); } },200); }); }
      clearInterval(barIv); if(winner===-2) break;
      if(winner>=0){ pos[winner]++; place(); A.sfx(winner===0?"win":"good"); drawScreen(R,it,pack,word(it)); hud.querySelector(".p"+winner).textContent=pos[winner];
        A.say(winner===0?(mode==="zwei"?names[0]+"! ":L("Super! ","Great! "))+word(it)+"!":mode==="zwei"?names[1]+"! "+word(it)+"!":L("Myna war schneller: ","Myna was faster: ")+word(it)+"!"); if(winner===0&&mode!=="zwei") lernOk(); }
      else { drawScreen(R,it,pack,word(it)); A.say(L("Das ist: ","That is: ")+word(it)+L(". Sagt es beide nach!",". Both say it after me!")); }
      await wait(2200); }
    const won=pos[0]>=C.felder?0:pos[1]>=C.felder?1:-1; drawScreen(R,null,pack,won>=0?"🏆 "+names[won]:""); 
    if(!quit&&won>=0){ const P=C.taler||{sieger:20,zweiter:10}; A.earnTaler(won===0?P.sieger:P.zweiter,"Duell"); if(mode==="zwei"){ A.trophy&&A.trophy("duell","gold"); } else A.trophy&&A.trophy("duell",won===0?"gold":"silber"); A.cheer&&A.cheer(); A.sfx("win"); }
    hud.querySelector(".du-tap").innerHTML=`<div class="mw-end"><h2>🏆 ${won>=0?esc(names[won]):"🙂"}</h2><p>${esc(names[0])}: <b>${pos[0]}</b> · ${esc(names[1])}: <b>${pos[1]}</b></p><button class="mw-ok">👍 ${L("Zurück","Back")}</button></div>`;
    if(won>=0) A.say(won===0?L(`${names[0]} gewinnt! Pokal und 20 Taler!`,`${names[0]} wins! A trophy and 20 coins!`):mode==="zwei"?L(`${names[1]} gewinnt!`,`${names[1]} wins!`):L("Myna gewinnt diesmal – du bekommst 10 Taler. Nochmal?","Myna wins this time – you get 10 coins. Again?"));
    await new Promise(res=>{ hud.querySelector(".mw-ok").onpointerdown=e=>{ e.stopPropagation(); res(); }; setTimeout(res,quit?10:25000); }); for(const t of tok) R.g.remove(t); endMini(); }

  /* ================= SKATESHOP (begehbar) + Skate-Strasse (Idee Adam) ================= */
  let SK=null; const skcfg=async()=>{ if(SK) return SK; try{ SK=await fetch("config/skateshop.json").then(r=>r.json()); }catch(e){ SK={boards:[{id:"holz",de:"Holz-Board",en:"Wood board",preis:0,tempo:2,sprung:2,trick:1}],zubehoer:[],farben:[],sticker:[],strasse:{}}; } return SK; };
  const skOwned=()=>A.store.get("skate.boards",["holz"])||["holz"], skCur=()=>A.store.get("skate.board","holz")||"holz", skStyle=()=>A.store.get("skate.style",{})||{}, skGear=()=>A.store.get("skate.gear",[])||[];
  function buildSkateExterior(){ const x=-30, z=21, g=new T.Group(); g.position.set(x,0,z); A.scene.add(g);
    const brick=new T.MeshStandardMaterial({map:canvasTex(256,256,(c,w,h)=>{ c.fillStyle="#3b3f58"; c.fillRect(0,0,w,h); c.fillStyle="#454a66"; for(let r=0;r<16;r++) for(let k=0;k<8;k++) c.fillRect(k*32+(r%2)*16+1,r*16+1,30,14); },[3,2]),roughness:.85});
    box(g,13,6.4,9,brick,0,3.2,.5); box(g,13.6,.5,9.6,std(0x1f2340),0,6.65,.5); const glass=new T.MeshStandardMaterial({color:0x9fd4f0,transparent:true,opacity:.5,metalness:.5,roughness:.05,envMap:A.ENV});
    box(g,4,4,.12,glass,-3.5,2.4,-4.02,{noShadow:true}); box(g,2.6,3.2,.12,glass,2.2,1.6,-4.02,{noShadow:true}); box(g,2.8,.15,.3,std(0xffd23f),2.2,3.3,-4.1);
    const neon=textPlane(g,label("SKATE","🛹","#ff3fa4","#fff",640,160),6,1.5,0,5.3,-4.08,0); neon.rotation.y=Math.PI; neon.material.color=new T.Color(1.2,1.2,1.2);
    const pl=new T.PointLight(0xff3fa4,1,10,2); pl.position.set(0,5.2,-5); g.add(pl);
    /* Rampe vor dem Laden */ const sh=new T.Shape(); sh.moveTo(0,0); sh.lineTo(3,0); sh.quadraticCurveTo(3,1.6,4.2,1.6); sh.lineTo(4.2,0); sh.lineTo(0,0); const rmp=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:false}),std(0x2f6fd6,{roughness:.5})); rmp.position.set(-6.2,0,-7.3); g.add(rmp);
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); A.solidBox(x-6.6,x+6.6,z-4,z+5,7); A.solidBox(x-6.2,x-2,z-7.3,z-4.9,2);
    EXT.skate={doorX:x+2.2,doorZ:z-4.3,outX:x+2.2,outZ:z-6.8,outYaw:Math.PI}; }
  function buildSkateRoom(){ const fl=new T.MeshStandardMaterial({map:wood("#c49a6c","#8a6a46",[4,3]),roughness:.4}); const C=SK;
    const R=makeRoom("skate",{W:20,D:16,H:5.2,floor:fl,wall:std(0x2b3140,{roughness:.85}),trim:0xff3fa4,lights:[[-5,-3],[5,-3],[0,3]],cam:6.4}); const g=R.g, {W,D}=R;
    const SR=window.SkateReal?SkateReal.shop(T,g,R,{kasseX:-3,kasseZ:D/2-4.5,rampeX:3.5,rampeZ:3.2}):null; /* Adam 18.12.: realistischer Laden */
    /* Board-Wand: alle Boards in Regalen */ const rack=std(0x9aa3b8,{metalness:.7,roughness:.3});
    C.boards.forEach((b,i)=>{ const bx=-W/2+2+i*2.6, bz=-D/2+.4; const bd=window.Skate?Skate.board(T,b,{}):new T.Group(); bd.rotation.x=-Math.PI/2+.25; bd.rotation.z=Math.PI/2; bd.scale.setScalar(2.2); bd.position.set(bx,2.4,bz+.2); g.add(bd); if(SR) SR.halterung(g,bx,2.4,bz+.02); else box(g,.9,.08,.5,rack,bx,1.0,bz+.25);
      const tag=textPlane(g,label((b.preis?"🪙 "+b.preis:L("gratis","free")),"",b.preis>=600?"#c8102e":"#1f2340","#fff",256,96),1,.38,bx,.65,bz+.52,0); R.solid(bx,bz+.3,1,.7);
      R.spot("board-"+b.id,bx,bz+1.6,()=>"🛹 "+(EN()?b.en:b.de),()=>boardCard(b),1.2); });
    /* Helme, Schuhe, Schoner */ C.zubehoer.forEach((z,i)=>{ const zx=W/2-1.2, zz=-3+i*2.4; box(g,1.4,1,1.2,std(0xff3fa4,{roughness:.6}),zx,.5,zz); const sp=new T.Sprite(new T.SpriteMaterial({map:emojiTex(z.e)})); sp.position.set(zx,1.4,zz); sp.scale.set(.8,.8,.8); g.add(sp); R.solid(zx,zz,1.4,1.2); R.spot("gear-"+z.id,zx-1.6,zz,()=>z.e+" "+(EN()?z.en:z.de)+" · 🪙 "+z.preis,()=>gearCard(z),1.2); });
    /* Spiegel, Theke mit Verkäufer, Pokalregal, Test-Rampe */ const mir=new T.Mesh(new T.PlaneGeometry(1.6,2.6),new T.MeshStandardMaterial({color:0xdfefff,metalness:1,roughness:.02,envMap:A.ENV,envMapIntensity:1.6})); mir.position.set(-W/2+.04,1.6,1); mir.rotation.y=Math.PI/2; g.add(mir); box(g,.08,2.8,1.8,std(0xffd23f),-W/2+.02,1.6,1);
    box(g,4,1.1,1.1,std(0x1f2340,{roughness:.4}),-3,.55,D/2-4.5); box(g,4.2,.08,1.3,std(0xff3fa4),-3,1.12,D/2-4.5); R.solid(-3,D/2-4.5,4,1.1); const sell=npc(g,-3,D/2-5.7,0,{fig:"b_ninja",shirt:0xff3fa4,pants:0x1f2340}); if(sell) R.npcs.push(sell);
    R.spot("farben",-3,D/2-3.4,()=>L("🎨 Board gestalten","🎨 Design your board"),()=>styleCard(),1.6);
    const shelf=new T.Group(); shelf.position.set(3.5,0,-D/2+.35); g.add(shelf); for(let i=0;i<3;i++) box(shelf,4.6,.1,.6,std(0x7a5232),0,1.0+i*.8,.1); textPlane(shelf,label(L("Meine Pokale","My trophies"),"🏆","#7a5232","#fff",512,110),2.6,.55,0,3.6,.12,0); R.trophyShelf=shelf;
    R.spot("pokale",3.5,-D/2+1.8,()=>L("🏆 Mein Pokalregal","🏆 My trophy shelf"),()=>window.Pokale&&Pokale.show(),1.6);
    const rmp=new T.Shape(); rmp.moveTo(0,0); rmp.lineTo(2,0); rmp.quadraticCurveTo(2,1.1,3,1.1); rmp.lineTo(3,0); rmp.lineTo(0,0); if(!SR){ const rm=new T.Mesh(new T.ExtrudeGeometry(rmp,{depth:2,bevelEnabled:false}),std(0x2f6fd6,{roughness:.5})); rm.position.set(2,0,2.2); g.add(rm); R.solid(3.5,3.2,3,2.2); } else R.solid(3.5,3.2,5.4,2.4);
    R.spot("strasse",3.2,5.6,()=>L("🛹 Skate-Strasse fahren!","🛹 Ride the skate street!"),()=>{ leave(); setTimeout(()=>startStreet(),900); },1.8);
    for(const [x,z] of [[W/2-.8,D/2-.9],[-W/2+.8,D/2-.9]]){ plant(g,x,z,1.1); R.solid(x,z,.8,.8); }
    R.onEnter=()=>{ fillTrophies(R); A.say(L(`Willkommen im Skateshop, ${A.name()||""}! Schau dir die Boards an der Wand an.`,`Welcome to the skate shop, ${A.name()||""}! Check out the boards on the wall.`)); }; }
  function fillTrophies(R){ const sh=R.trophyShelf; sh.children.filter(c=>c.userData.trophy).forEach(c=>sh.remove(c)); const l=window.Pokale?Pokale.list().slice(-15):[]; const col={bronze:0xcd7f32,silber:0xc0c7d1,gold:0xffd23f,myna:0x219ebc};
    l.forEach((x,i)=>{ const t=new T.Group(); t.userData.trophy=1; const m=std(col[x.p]||0xffd23f,{metalness:.9,roughness:.2,envMap:A.ENV}); cylm(t,.12,.16,.06,m,0,.03,0,16); cylm(t,.03,.03,.22,m,0,.15,0,8); const cup=cylm(t,.16,.08,.22,m,0,.36,0,16); t.position.set(-2+(i%5)*1,1.05+Math.floor(i/5)*.8,.15); sh.add(t); }); }
  function stars(n){ return "⭐".repeat(n)+"☆".repeat(Math.max(0,5-n)); }
  function boardCard(b){ const own=skOwned().includes(b.id), cur=skCur()===b.id, can=A.S.taler>=b.preis;
    const d=ui("w2 sk-ov",`<h2>🛹 ${esc(EN()?b.en:b.de)}<span class="tl">🪙 ${A.S.taler}</span></h2><div class="sk-prev"><canvas width="360" height="200"></canvas></div><div class="bk-book"><div><span>${L("Tempo","Speed")}</span><b>${stars(b.tempo)}</b></div><div><span>${L("Sprung","Jump")}</span><b>${stars(b.sprung)}</b></div><div><span>${L("Trick","Trick")}</span><b>${stars(b.trick)}</b></div></div>
      ${own?(cur?`<button class="close" disabled>✅ ${L("Dein Board","Your board")}</button>`:`<button class="close bk-go" data-use style="background:#5ee6c4">🛹 ${L("Dieses Board nehmen","Use this board")}</button>`):buyBtn("data-buy",can,b.preis,"🛒 "+L("Kaufen","Buy"))}`);
    preview(d.querySelector("canvas"),b); on(d,"[data-buy]",()=>{ if(A.S.taler<b.preis){ missHint(b.preis-A.S.taler); return; } if(!A.spendTaler(b.preis)) return; A.store.set("skate.boards",[...skOwned(),b.id]); A.store.set("skate.board",b.id); A.sfx("win"); A.celebrate(); A.say(L(`Das ${b.de} gehört dir!`,`The ${b.en} is yours!`)); boardCard(b); });
    on(d,"[data-use]",()=>{ A.store.set("skate.board",b.id); A.sfx("good"); boardCard(b); }); A.say((EN()?b.en:b.de)+"."); }
  /* drehende Vorschau mit eigenem kleinen Renderer */
  let PR_=null; function preview(cv,b){ try{ if(!PR_) PR_=new T.WebGLRenderer({antialias:true,alpha:true}); PR_.setSize(360,200,false); const sc=new T.Scene(); sc.add(new T.HemisphereLight(0xffffff,0x666666,1)); const dl=new T.DirectionalLight(0xffffff,.8); dl.position.set(2,3,2); sc.add(dl);
      const bd=Skate.board(T,b,skStyle()); bd.scale.setScalar(2.6); sc.add(bd); const cam=new T.PerspectiveCamera(35,360/200,.1,50); cam.position.set(0,1.6,3.6); cam.lookAt(0,.25,0); const ctx=cv.getContext("2d"); let t=0;
      const tick=()=>{ if(!cv.isConnected) return; t+=.02; bd.rotation.y=t; bd.rotation.z=Math.sin(t*1.3)*.15; PR_.render(sc,cam); ctx.clearRect(0,0,360,200); ctx.drawImage(PR_.domElement,0,0,360,200); requestAnimationFrame(tick); }; tick(); }catch(e){} }
  function gearCard(z){ const own=skGear().includes(z.id), can=A.S.taler>=z.preis; const d=ui("w2 sk-ov",`<h2>${z.e} ${esc(EN()?z.en:z.de)}<span class="tl">🪙 ${A.S.taler}</span></h2><p class="bk-say">${L("Sicher und cool auf dem Board!","Safe and cool on your board!")}</p>${own?`<button class="close" disabled>✅ ${L("Gehört dir","Yours")}</button>`:buyBtn("data-buy",can,z.preis,"🛒 "+L("Kaufen","Buy"))}`);
    on(d,"[data-buy]",()=>{ if(A.S.taler<z.preis){ missHint(z.preis-A.S.taler); return; } if(!A.spendTaler(z.preis)) return; A.store.set("skate.gear",[...skGear(),z.id]); A.sfx("win"); gearCard(z); }); }
  function styleCard(){ const C=SK, b=C.boards.find(x=>x.id===skCur())||C.boards[0], st=skStyle(); const d=ui("w2 sk-ov",`<h2>🎨 ${L("Board gestalten","Design your board")}</h2><div class="sk-prev"><canvas width="360" height="200"></canvas></div><p class="bk-say">${L("Farbe:","Colour:")}</p><div class="sk-row">${C.farben.map(c=>`<button data-f="${c}" style="background:${c}" class="${st.farbe===c?"on":""}"></button>`).join("")}</div><p class="bk-say">${L("Sticker:","Sticker:")}</p><div class="sk-row">${C.sticker.map(e=>`<button data-s="${e}" class="${st.sticker===e?"on":""}">${e}</button>`).join("")}</div>`);
    preview(d.querySelector("canvas"),b); on(d,"[data-f]",x=>{ A.store.set("skate.style",Object.assign({},skStyle(),{farbe:x.dataset.f})); styleCard(); }); on(d,"[data-s]",x=>{ A.store.set("skate.style",Object.assign({},skStyle(),{sticker:x.dataset.s})); styleCard(); }); }
  function startStreet(){ const C=SK, b=C.boards.find(x=>x.id===skCur())||C.boards[0]; A.startSkate({board:b,style:skStyle(),config:C.strasse,evening:window.__skAbend}); }
  /* ---------- Start ---------- */
  function css(){ if(document.getElementById("w2-css")) return; const s=document.createElement("style"); s.id="w2-css"; s.textContent=`
  .bk-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.bk-tabs button{border:0;border-radius:14px;padding:9px 12px;font:900 .95rem Nunito,sans-serif;background:#efeaff;color:#2a2160}.bk-tabs button.on{background:#2f6fd6;color:#fff}
  .bk-say{font:800 1.08rem Nunito,sans-serif;background:#f3f7ff;border-radius:16px;padding:10px 14px;margin:8px 0;color:#2a2160}
  .bk-big{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.bk-big button{border:0;border-radius:22px;background:#fffdf5;box-shadow:0 5px 0 #0002;border:3px solid #ffd36e;padding:14px 8px;font:900 2.6rem Nunito,sans-serif;display:flex;flex-direction:column;align-items:center;gap:2px;color:#2a2160}.bk-big b{font-size:1.15rem}.bk-big small{font:700 .85rem Nunito,sans-serif;opacity:.75}
  #w2-exit{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(78px + var(--sab,0px));z-index:2147483000;border:0;border-radius:999px;background:#ff5d73;color:#fff;font:900 1.6rem Nunito,sans-serif;padding:14px 40px;box-shadow:0 6px 0 #c23a50,0 8px 24px #0005;touch-action:manipulation}
  #w2-exit:active{transform:translateX(-50%) translateY(4px);box-shadow:0 2px 0 #c23a50}
  .rg-shop.w2{padding-bottom:160px}.bk-miss{color:#2a2160}
  .bk-start .box{max-width:760px}.bk-start .bk-main button{padding:30px 10px;font-size:4rem}.bk-start .bk-main b{font-size:1.8rem}
  .bk-main{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:10px 0}.bk-main button{border:0;border-radius:26px;padding:20px 8px;font:900 3.2rem Nunito,sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px;color:#2a2160;box-shadow:0 7px 0 #0003}.bk-main .dep{background:#5ee6c4}.bk-main .get{background:#ffd36e}.bk-main b{font-size:1.5rem}.bk-main small{font:800 1rem Nunito,sans-serif;opacity:.8}
  .bk-pad{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;justify-content:center;margin:6px 0}.bk-disp{flex:1 1 220px;background:#1f2340;color:#ffd36e;border-radius:22px;padding:14px 18px;text-align:right;font:900 2.6rem Nunito,sans-serif}.bk-disp small{display:block;color:#fff;font:800 1rem Nunito,sans-serif;margin-top:4px}
  .bk-keys{flex:0 1 300px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.bk-keys button{border:0;border-radius:18px;background:#fff;box-shadow:0 5px 0 #0002;border:3px solid #e3dcff;font:900 2rem Nunito,sans-serif;padding:10px 0;color:#2a2160;min-height:62px}.bk-keys .del{background:#ffe3e8;border-color:#ffb3c1}.bk-keys .ok{background:#5ee6c4;border-color:#3cc9a5}
  .bk-nums small{grid-column:1/-1;font:800 .9rem Nunito,sans-serif;opacity:.7}
  .bk-count{margin:10px 0;padding:12px 16px;border-radius:18px;background:#eef3ff;font:900 1.35rem Nunito,sans-serif;text-align:center;color:#2a2160}.bk-count.ready{background:#fff3c4}
  .bk-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:10px;margin:8px 0}.bk-nums button{border:0;border-radius:20px;background:#ffd36e;box-shadow:0 5px 0 #c99a2e;font:900 1.3rem Nunito,sans-serif;padding:8px 0;color:#2a2160}.bk-nums button:disabled{opacity:.35}
  .bk-own{display:flex;gap:8px;justify-content:center;margin:6px 0}.bk-own input{width:150px;font:900 1.3rem Nunito,sans-serif;border-radius:14px;border:3px solid #ddd;padding:8px;text-align:center}.bk-own button{border:0;border-radius:14px;background:#5ee6c4;font:900 1.1rem Nunito,sans-serif;padding:8px 14px}
  .bk-book{display:grid;gap:6px;margin:8px 0}.bk-book div{display:flex;justify-content:space-between;background:#fffdf5;border-radius:14px;padding:10px 14px;font:800 1.15rem Nunito,sans-serif;color:#2a2160;border:2px solid #f0e6c8}.bk-book .sum{background:#fff4c8;border-color:#ffd36e;font-size:1.35rem}
  .bk-mount{font-size:1.6rem;line-height:1;letter-spacing:-6px;text-align:center;padding:8px;word-break:break-all;max-height:120px;overflow:hidden}
  .bk-go:disabled{opacity:.5}
  .w2mini .rg-top,.w2mini .rg-right,.w2mini .rg-btns,.w2mini .rg-joy,.w2mini .rg-taler,.w2mini .rg-bars,.w2mini .rg-tools,.w2mini .rg-stats,.w2mini .rg-drive,.w2mini .rg-site,.w2mini .rg-michint,.w2mini .rg-boost,.w2mini .rg-help,.w2mini .rg-close,.w2mini #rg-info{display:none!important}
  .w2-hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:Nunito,sans-serif}.w2-hud button,.w2-hud .mw-end{pointer-events:auto}
  .mw-word{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#fffdf5;border-radius:20px;padding:6px 16px;font:900 2.2rem Nunito,sans-serif;color:#2a2160;box-shadow:0 5px 0 #0003;display:flex;gap:4px;align-items:center}.mw-word span{opacity:.3}.mw-word span.got{opacity:1;color:#2fb84a}.mw-word span.next{opacity:1;color:#ff4d6d;text-decoration:underline}
  .mw-score{position:absolute;left:12px;top:12px;background:#1f2340cc;color:#fff;border-radius:16px;padding:8px 12px;font:900 1.1rem Nunito,sans-serif}
  .du-bar{position:absolute;left:50%;top:64px;transform:translateX(-50%);width:min(60vw,520px);height:14px;border-radius:8px;background:#ffffff33;overflow:hidden}.du-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#5ee6c4,#ffd36e)}
  .du-tap{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:24px}.du-tap.two{justify-content:space-between;padding:0 16px}.du-side{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:46vw}
  .du-side button{pointer-events:auto;border:0;border-radius:18px;padding:14px 18px;font:900 1.3rem Nunito,sans-serif;background:#fffdf5;color:#2a2160;box-shadow:0 5px 0 #0003;min-width:120px}.du-side.s1 button{background:#ffe3f1}.du-side button.ok{background:#5ee6c4}.du-side button.no{background:#ff9aa8;opacity:.6}
  .du-ov .bk-big button.on{border-color:#2f6fd6;background:#eaf2ff}
  .sk-prev{display:flex;justify-content:center;background:radial-gradient(#fff,#e9eefc);border-radius:18px;margin:6px 0}.sk-prev canvas{width:360px;max-width:100%;height:auto}
  .sk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.sk-row button{width:52px;height:52px;border-radius:14px;border:3px solid #fff;box-shadow:0 3px 0 #0002;font-size:1.6rem;background:#fffdf5}.sk-row button.on{border-color:#2f6fd6;box-shadow:0 0 0 3px #2f6fd6}
  .mw-x{position:absolute;right:12px;top:12px;width:48px;height:48px;border-radius:50%;border:0;background:#ff4d6d;color:#fff;font-size:1.4rem}
  .fb-t{position:absolute;width:86px;height:86px;margin:-43px 0 0 -43px;border-radius:18px;border:4px solid #fff9;background:#ffffff22;box-shadow:0 0 0 3px #0002}.fb-t.hint{border-color:#ffd36e;box-shadow:0 0 24px 8px #ffd36ecc;animation:wsPulse 1s infinite}
  .mw-end{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffdf5;border-radius:26px;padding:18px 26px;text-align:center;color:#2a2160;font:800 1.2rem Nunito,sans-serif;box-shadow:0 10px 30px #0006}.mw-end h2{margin:0 0 6px}.mw-ok{border:0;border-radius:16px;background:#5ee6c4;font:900 1.2rem Nunito,sans-serif;padding:12px 20px;margin-top:8px}.vipb{background:#c8102e;color:#ffd36e;border-radius:10px;padding:2px 8px;font-size:.9rem}
  @media (max-height:560px){#w2-exit{left:calc(8px + var(--sal,0px));top:calc(8px + var(--sat,0px));bottom:auto;transform:none;font-size:1.05rem;padding:9px 16px}#w2-exit:active{transform:translateY(3px)}
    .rg-shop.w2{padding:6px}.rg-shop.bk-ov .box{padding:10px 14px}.rg-shop.bk-ov h2{font-size:1.25rem;margin:0 0 4px}.rg-shop.bk-ov .note{display:none}
    .rg-shop.bk-ov .bk-say{font-size:.95rem;padding:6px 10px;margin:4px 0}.bk-tabs button{font-size:.85rem;padding:5px 8px}
    .bk-main,.bk-start .bk-main{gap:10px;margin:6px 0}.bk-main button,.bk-start .bk-main button{padding:8px 6px;font-size:2.1rem}.bk-main b,.bk-start .bk-main b{font-size:1.15rem}.bk-main small{font-size:.8rem}
    .bk-big{gap:8px}.bk-big button{padding:6px;font-size:1.5rem;flex-direction:row;justify-content:center;gap:8px}.bk-big b{font-size:1rem}.bk-big small{font-size:.75rem}
    .bk-pad{flex-wrap:nowrap;gap:10px;margin:4px 0}.bk-disp{font-size:1.7rem;padding:8px 12px;flex:1 1 auto}.bk-disp small{font-size:.85rem}
    .bk-keys{flex:0 0 250px;gap:5px}.bk-keys button{min-height:40px;font-size:1.35rem;padding:3px 0;border-width:2px}
    .bk-nums{gap:6px;margin:4px 0}.bk-nums button{font-size:1rem;padding:5px 0}.bk-book div{padding:6px 12px}.bk-count{font-size:1.05rem;padding:7px 10px;margin:6px 0}.bk-mount{font-size:.9rem}}
`; document.head.append(s); }
  /* Antippen von Figuren im Raum (z. B. Bankangestellte) */
  function tapSetup(){ const cv=A.root.querySelector("canvas"); if(!cv||cv._w2tap) return; cv._w2tap=1; let d0=null; const rc=new T.Raycaster(), v=new T.Vector2();
    cv.addEventListener("pointerdown",e=>{ d0={x:e.clientX,y:e.clientY,t:Date.now()}; },true);
    cv.addEventListener("pointerup",e=>{ const R=A.S.room; if(!R||!R.tapTargets||!d0||document.querySelector(".rg-shop.w2")) return; if(Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>14||Date.now()-d0.t>600) return;
      const r=cv.getBoundingClientRect(); v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1); rc.setFromCamera(v,A.camera);
      for(const tt of R.tapTargets){ if(rc.intersectObject(tt.obj,true).length){ tt.fn(); return; } } },true); }
  function init(api){ A=api; T=api.T; css(); setTimeout(tapSetup,500); buildBankExterior(); buildBankRoom(); buildCarshopRoom(); buildMarktRoom(); buildFussballPlatz(); buildDuellSchild(); buildSkateExterior(); skcfg().then(()=>{ buildSkateRoom(); EXT.skate&&0; }); EXT.carshop={doorX:24,doorZ:17.3,outX:24,outZ:14.2,outYaw:Math.PI}; EXT.sweets={doorX:-12,doorZ:17.2,outX:-12,outZ:14.2,outYaw:Math.PI}; A.S.wfx.push(dt=>{ actTick(); exitTick(); const R=A.S.room; if(R){ for(const f of R.npcs) try{ A.Figur.tick(f,dt,{}); }catch(e){} for(const fn of R.ticks) fn(dt); } }); }
  const LABELS={bank:()=>L("🏦 Rein","🏦 In"),fussball:()=>L("⚽ Fussball spielen","⚽ Play football"),duell:()=>L("🐶 Tier-Duell","🐶 Animal duel"),skate:()=>L("🛹 Skateshop","🛹 Skate shop")};
  window.Welt2={init,startStreet,enter,leave,has:id=>!!ROOMS[id]||!!LABELS[id],label:id=>LABELS[id]?LABELS[id]():"",open:id=>{ if(id==='fussball') return startFussball(); if(id==='duell') return startDuell(); if(ROOMS[id]) enter(id); },lernOk,bankUI,get rooms(){ return ROOMS; },spar:()=>spar(),_bank:{setSec:v=>{ sparSec=v; },reset:()=>{ setSpar(null); sparSec=null; padVal=""; }},addRoomLabel:(id,fn)=>{ LABELS[id]=fn; },_:{makeRoom,ui,closeUI,on,box,cylm,sph,plant,npc,textPlane,label,marble,wood,tiles,std,canvasTex,local,EXT,rnd,esc,L}};
})();
