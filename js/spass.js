/* MynaLingua 1.0.4 – Spass-Paket für die Block-Welt (Lernfluss, Jubel, Tagesziel, Überraschungen)
   • Lernfluss: der gesuchte Buchstabe erscheint im Blickfeld; nach ein paar Sekunden zeigt ein Lichtstrahl mit Pfeil den Weg
     (früher, wenn das Kind länger sucht oder daneben greift – später, wenn es schnell ist). Falsche Buchstaben kosten nichts mehr:
     sie hüpfen lustig weg und sagen ihren Laut. Beim ersten Fehlgriff erklärt Myna den Unterschied.
   • Serie: richtige Buchstaben hintereinander ohne Fehlgriff geben Extra-Taler.
   • Tagesziel: 5 Wörter am Tag → Schatz mit Talern, Konfetti; Tage in Folge werden gezählt.
   • Leben: Figur winkt und tanzt, der Hund freut sich mit; antippen = Reaktion. Ab und zu liegt ein Geschenk in der Welt.
   Alles sanft: nichts Gruseliges, Fehler kosten nie etwas. Texte DE/EN, Werte in config/spiel.json → «spass».
   Spass.init(api) · Spass.tick(dt,now) · Spass.richtig(l) · Spass.falsch(l) · Spass.wortFertig(w) · Spass.sichtWinkel() · Spass.hud() */
(function(){
  let A=null, T=null, S=null; const st={serie:0,falschZiel:0,ziel:"",sucheT:0,zeiten:[],strahl:null,geschenk:null,geschenkT:55,ruheT:0,gesagt:"",kT:0,tap:null,hallo:false};
  const CFG=()=>Object.assign({an:true,woerter:5,taler:25,serieAb:[5,10,15,20],serieTaler:[3,5,8,10],hilfeSek:7,geschenkSek:[70,130],geschenkTaler:[5,8,12]},((window.MYNA_GAME||{}).spass)||{});
  const EN=()=>A&&A.lang()==="en", L=(de,en)=>EN()?en:de, rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
  const an=()=>!!A&&CFG().an!==false;
  const heute=()=>{ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  const tagDavor=t=>{ const d=new Date(t+"T12:00:00"); d.setDate(d.getDate()-1); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  /* ---------- Tagesziel (pro Kinderprofil gespeichert) ---------- */
  function ziel(){ let z=A.store.get("spass.ziel",null); if(!z||z.tag!==heute()) z={tag:heute(),n:0,fertig:false}; return z; }
  function tage(){ const t=A.store.get("spass.tage",null)||{last:"",serie:0}; if(t.last!==heute()&&t.last!==tagDavor(heute())) t.serie=0; return t; }
  function css(){ if(document.getElementById("sp-css")) return; const s=document.createElement("style"); s.id="sp-css"; s.textContent=`
#rg .rg-hearts.sp{display:flex;align-items:center;gap:6px;font:900 .95rem Nunito,sans-serif;color:#fff;background:#000a;border:2px solid #ffd36e;border-radius:14px;padding:3px 10px;letter-spacing:0;max-width:none!important;white-space:nowrap}
#rg .rg-hearts.sp .bar{width:54px;height:9px;border-radius:6px;background:#ffffff33;overflow:hidden}#rg .rg-hearts.sp .bar i{display:block;height:100%;background:#5ee6c4;border-radius:6px;transition:width .4s}
#rg .rg-hearts.sp .fl{color:#ffb020}#rg .rg-hearts.sp.pop{animation:pop .45s ease}
.sp-konf{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:4}.sp-konf i{position:absolute;top:-24px;width:11px;height:16px;border-radius:3px;animation:spFall linear forwards}
@keyframes spFall{to{transform:translate3d(var(--dx),108vh,0) rotate(var(--r));opacity:.9}}
.sp-ziel{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);z-index:5;pointer-events:none;text-align:center;color:#2a2160;background:#fffdf5;border:5px solid #ffd36e;border-radius:28px;padding:14px 26px;box-shadow:0 8px 0 #0004;font:900 clamp(1.1rem,3.6vw,1.7rem) Nunito,sans-serif;animation:spZiel 4.2s ease forwards;max-width:86vw}
.sp-ziel .big{font-size:clamp(3rem,12vw,5rem);line-height:1.05;animation:spHop .5s ease 3}.sp-ziel small{display:block;font-size:.72em;color:#5a4fb0}
@keyframes spZiel{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}10%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}16%{transform:translate(-50%,-50%) scale(1)}88%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(.9)}}
@keyframes spHop{50%{transform:translateY(-16px) rotate(-6deg)}}
#rg .rg-boost{bottom:330px}
@media (max-width:700px){ #rg .rg-boost{bottom:296px;left:12px;min-width:0;font-size:.9rem} #rg .rg-left .rg-info{display:none} #rg[data-phase="build"] .rg-left .rg-info{display:flex} #rg .rg-left .rg-taler small{display:none} #rg .rg-left .rg-bars i{width:62px}
  #rg .rg-hearts.sp{font-size:.82rem;padding:2px 8px}#rg .rg-hearts.sp .bar{width:40px} }
@media (max-width:420px){ #rg .rg-boost{bottom:244px} }
@media (max-height:520px){ #rg .rg-boost{bottom:196px;left:178px} #rg .rg-left .rg-hearts.sp{display:flex} }`; document.head.append(s); }
  function hud(pop){ const el=A.root.querySelector("#rg-hearts"); if(!el) return; const z=ziel(), c=CFG(), t=tage(); el.classList.add("sp");
    const h=`🎯 ${z.fertig?"✅":""}<b>${z.n}</b>${z.fertig?"":"/"+c.woerter}<span class="bar"><i style="width:${Math.min(100,z.n/c.woerter*100)}%"></i></span>`+(st.serie>=2?`<span class="fl">🔥 ${st.serie}</span>`:"")+(t.serie>=2?`<span>📅 ${t.serie}</span>`:"");
    if(el.dataset.h!==h){ el.dataset.h=h; el.innerHTML=h; el.title=L("Tagesziel · Serie · Tage in Folge","Daily goal · streak · days in a row"); } if(pop){ el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } }
  function konfetti(n){ try{ const d=document.createElement("div"); d.className="sp-konf"; const F=["#ff4d6d","#ffd23f","#5ee6c4","#2f6fd6","#9b5de5","#ff8a1c","#ffffff"]; let h="";
      for(let i=0;i<(n||44);i++) h+=`<i style="left:${rnd(0,100).toFixed(1)}%;background:${pick(F)};--dx:${rnd(-70,70).toFixed(0)}px;--r:${rnd(-900,900).toFixed(0)}deg;animation-duration:${rnd(1.3,2.4).toFixed(2)}s;animation-delay:${rnd(0,.35).toFixed(2)}s"></i>`;
      d.innerHTML=h; A.root.append(d); setTimeout(()=>d.remove(),3000); }catch(e){} }
  const fig=()=>A.pv&&A.pv.fig, hund=()=>{ try{ return A.hund&&A.hund(); }catch(e){ return null; } };
  function jubel(gross){ const f=fig(), F=window.Figur; try{ if(f&&F){ if(gross&&F.dance) F.dance(f,2.6); else if(Math.random()<.4&&F.dance&&f.neu) F.dance(f,1.6); else F.cheer(f); } }catch(e){} const h=hund(); if(h&&h.freu){ h.freu(gross?2.4:1.4); if(gross||Math.random()<.5) setTimeout(()=>{ try{ A.sfx("wuff"); }catch(e){} },520); } }
  /* ---------- gesuchter Buchstabe: im Blickfeld erscheinen ---------- */
  function sichtWinkel(){ const fx=-Math.sin(S.yaw), fz=-Math.cos(S.yaw), a0=Math.atan2(fz,fx), asp=Math.min(1.6,innerWidth/Math.max(1,innerHeight)); return a0+(Math.random()-.5)*Math.min(.9,.25+asp*.42); }
  /* ---------- Lichtstrahl + Pfeil über dem gesuchten Buchstaben ---------- */
  function strahl(){ if(st.strahl) return st.strahl; const g=new T.Group(); g.visible=false;
    const s=new T.Mesh(new T.CylinderGeometry(.42,.42,11,16,1,true),new T.MeshBasicMaterial({color:0x5ee6c4,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})); s.position.y=6.4; g.add(s);
    const p=new T.Mesh(new T.ConeGeometry(.42,.8,4),new T.MeshBasicMaterial({color:0xffd23f})); p.rotation.x=Math.PI; p.position.y=2.6; g.add(p); const sch=new T.Mesh(new T.CylinderGeometry(.14,.14,.7,8),new T.MeshBasicMaterial({color:0xffd23f})); sch.position.y=3.3; g.add(sch);
    g.traverse(o=>{ if(o.geometry) o.geometry.userData.keep=true; if(o.material) o.material.userData.keep=true; }); g.userData={p,sch}; A.scene.add(g); return (st.strahl=g); }
  const zielBuchstabe=()=>{ const nd=S.word&&S.word[S.idx]; if(!nd) return null; const pp=A.player.position; let b=null, bd=1e9; for(const l of S.letters){ if(l.ch!==nd) continue; const d=Math.hypot(l.m.position.x-pp.x,l.m.position.z-pp.z); if(d<bd){ bd=d; b=l; } } return b; };
  const hilfeAb=()=>{ const c=CFG(); if(st.falschZiel>=2) return 0; const z=st.zeiten; if(z.length<3) return c.hilfeSek; const m=z.reduce((a,b)=>a+b,0)/z.length; return Math.max(4,Math.min(12,m*1.4)); };
  /* Ist der gesuchte Buchstabe nicht im Bild, hüpft er vor das Kind (allein spielen; zu zweit bleibt alles am Ort) */
  const imBild=l=>{ const v=l.m.position.clone().project(A.camera), pp=A.player.position; return v.z<1&&Math.abs(v.x)<.74&&v.y>-.78&&v.y<.6&&Math.hypot(l.m.position.x-pp.x,l.m.position.z-pp.z)<11; };
  function insBild(){ const nd=S.word&&S.word[S.idx]; if(!nd||!A.solo()||S.phase==="night") return; const alle=S.letters.filter(l=>l.ch===nd&&!l.sent); if(alle.some(imBild)) return;
    const pp=A.player.position; let l=alle.filter(o=>o.by<2&&!o.hop).sort((a,b)=>a.m.position.distanceTo(pp)-b.m.position.distanceTo(pp))[0];
    for(let i=0;i<14;i++){ const a=sichtWinkel(), r=rnd(4.4,7.6), x=pp.x+Math.cos(a)*r, z=pp.z+Math.sin(a)*r; if(!A.frei(x,z)||S.letters.some(o=>o!==l&&Math.hypot(o.m.position.x-x,o.m.position.z-z)<1.8)) continue;
      if(!l){ try{ A.spawn(nd); }catch(e){} return; } const w=Math.hypot(x-l.m.position.x,z-l.m.position.z); l.hop={x0:l.m.position.x,z0:l.m.position.z,x1:x,z1:z,t:0,d:Math.min(.9,.4+w*.03),h:Math.min(4,1.2+w*.16)}; l.cool=performance.now()+700; A.sfx("sprung"); return; } }
  /* ---------- richtig / falsch ---------- */
  function richtig(l){ if(!an()) return; const c=CFG(); st.serie++; st.zeiten.push(Math.min(20,st.sucheT)); if(st.zeiten.length>6) st.zeiten.shift(); st.sucheT=0; st.falschZiel=0;
    try{ A.sfx("plink"+Math.min(7,st.serie)); }catch(e){} const i=c.serieAb.indexOf(st.serie);
    if(i>=0){ const n=c.serieTaler[i]||3; A.earnTaler(n,L("Serie","Streak")); A.banner("🔥 "+L(st.serie+"er-Serie!","Streak of "+st.serie+"!")+" +"+n+" 🪙",2); A.sfx("serie"); jubel(false); if(st.serie===c.serieAb[0]) A.sayQ(L("Wow, eine Serie!","Wow, a streak!")); }
    hud(i>=0); }
  function falsch(l){ if(!an()) return; const now=performance.now(), nd=S.word[S.idx]; l.cool=now+1600; st.serie=0; st.falschZiel++; hud();
    /* weghüpfen: vom Kind weg, an einen freien Platz */
    const pp=A.player.position, lx=l.m.position.x, lz=l.m.position.z; let dx=lx-pp.x, dz=lz-pp.z, d=Math.hypot(dx,dz)||1; dx/=d; dz/=d; let zx=lx, zz=lz;
    if(A.solo()) for(let i=0;i<8;i++){ const a=(i?(i%2?1:-1)*(.35+i*.22):rnd(-.3,.3)), ca=Math.cos(a), sa=Math.sin(a), r=2.6+(i>3?.8:0), x=lx+(dx*ca-dz*sa)*r, z=lz+(dx*sa+dz*ca)*r;
      if(A.frei(x,z)&&!S.letters.some(o=>o!==l&&Math.hypot(o.m.position.x-x,o.m.position.z-z)<1.7)){ zx=x; zz=z; break; } }
    l.hop={x0:lx,z0:lz,x1:zx,z1:zz,t:0}; A.sfx("boing");
    if(now>st.kT){ st.kT=now+1400; A.banner(L(`Das ist ein <b>${l.ch}</b> – wir suchen <b>${nd}</b> 🔎`,`That is <b>${l.ch}</b> – we need <b>${nd}</b> 🔎`),1.8);
      if(st.falschZiel===1) A.sagFehler(l.ch); else A.sagLaut(l.ch); } }
  /* ---------- Wort fertig: Jubel, Tagesziel ---------- */
  function wortFertig(w){ if(!an()) return; const c=CFG(), z=ziel(); z.n++; konfetti(z.n===c.woerter?90:36); jubel(false); A.sfx("jubel");
    if(z.n>=c.woerter&&!z.fertig){ z.fertig=true; const t=tage(); if(t.last!==heute()){ t.serie=(t.last===tagDavor(heute())?t.serie:0)+1; t.last=heute(); A.store.set("spass.tage",t); }
      setTimeout(()=>{ try{ A.earnTaler(c.taler,L("Tagesziel","Daily goal")); const d=document.createElement("div"); d.className="sp-ziel"; d.innerHTML=`<div class="big">🎁</div>${L("Tagesziel geschafft!","Daily goal done!")}<br>+${c.taler} 🪙${t.serie>=2?`<small>📅 ${t.serie} ${L("Tage in Folge!","days in a row!")}</small>`:""}`;
          A.root.append(d); setTimeout(()=>d.remove(),4300); konfetti(110); jubel(true); A.sfx("fanfare"); A.sayQ(L("Tagesziel geschafft! Super gemacht!","Daily goal done! Well done!")); }catch(e){} },2600); }
    A.store.set("spass.ziel",z); hud(true); }
  /* ---------- Geschenk in der Welt ---------- */
  function geschenkBauen(){ const g=new T.Group(), M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.45},o||{}));
    const k=new T.Mesh(new T.BoxGeometry(.9,.8,.9),M(0xff5fa2)); k.position.y=.4; g.add(k); const d=new T.Mesh(new T.BoxGeometry(1,.22,1),M(0xff8ac0)); d.position.y=.9; g.add(d);
    const b1=new T.Mesh(new T.BoxGeometry(.2,1.04,.94),M(0xffd23f,{emissive:new T.Color(0x6b4a00),emissiveIntensity:.4})); b1.position.y=.51; g.add(b1); const b2=b1.clone(); b2.rotation.y=Math.PI/2; g.add(b2);
    for(const s of [-1,1]){ const sl=new T.Mesh(new T.TorusGeometry(.17,.06,8,14),b1.material); sl.position.set(s*.17,1.14,0); sl.rotation.y=Math.PI/2; sl.rotation.x=s*.5; g.add(sl); }
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
  function geschenkNeu(){ const pp=A.player.position; for(let i=0;i<12;i++){ const a=sichtWinkel()+(i>5?rnd(-1,1):0), r=rnd(7,11), x=pp.x+Math.cos(a)*r, z=pp.z+Math.sin(a)*r; if(!A.frei(x,z)||S.letters.some(o=>Math.hypot(o.m.position.x-x,o.m.position.z-z)<1.6)) continue;
      const g=geschenkBauen(); g.position.set(x,0,z); A.scene.add(g); st.geschenk={g,t:0}; A.sfx("geschenk"); A.banner("🎁 "+L("Ein Geschenk! Lauf hin!","A present! Run to it!"),2.2); if(!st.geschenkGesagt){ st.geschenkGesagt=true; A.sayQ(L("Ein Geschenk! Lauf hin!","A present! Run to it!")); } return; } }
  function geschenkAuf(){ const G=st.geschenk; if(!G) return; const c=CFG(); st.geschenk=null; A.poof(G.g.position,22); A.drop(G.g); konfetti(60); A.sfx("fanfare"); jubel(false);
    const w=Math.random(), tal=pick(c.geschenkTaler);
    if(w<.4){ A.earnTaler(tal,L("Geschenk","Present")); A.banner("🎁 +"+tal+" 🪙",2); }
    else if(w<.6){ A.fx("feuerwerk"); A.banner("🎆 "+L("Feuerwerk!","Fireworks!"),2); }
    else if(w<.75){ A.fx("regenbogen"); A.banner("🌈 "+L("Ein Regenbogen!","A rainbow!"),2); }
    else if(w<.88){ A.fx("trick"); A.banner("🐦 "+L("Myna-Trick!","Myna trick!"),2); }
    else { const j=st.witze&&st.witze.length?pick(st.witze):null; if(j){ A.banner("😄 "+(EN()?j.en:j.de),6); A.sayQ(EN()?j.en:j.de); } else { A.earnTaler(tal,L("Geschenk","Present")); } } }
  /* ---------- Antippen: Figur winkt, Hund bellt ---------- */
  function tipp(x,y){ if(!S||!(S.phase==="day"||S.phase==="shop")||S.drive||S.room||S.talk) return; const cam=A.camera, v=new T.Vector3(), W=innerWidth, H=innerHeight, r=Math.max(46,Math.min(W,H)*.09);
    const nah=(px,py,pz)=>{ v.set(px,py,pz).project(cam); if(v.z>1) return 1e9; return Math.hypot((v.x*.5+.5)*W-x,(-v.y*.5+.5)*H-y); };
    const h=hund(), hp=A.hundPos&&A.hundPos(); if(h&&hp&&nah(hp.x,hp.y+.5,hp.z)<r){ A.sfx("wuff"); h.freu&&h.freu(1.6); A.poof({x:hp.x,y:hp.y-.6,z:hp.z},6); return; }
    const pp=A.player.position; if(nah(pp.x,pp.y+1.2,pp.z)<r*1.25){ const f=fig(), F=window.Figur; st.tipN=(st.tipN||0)+1; try{ if(f&&F){ if(st.tipN%3===0&&F.dance) F.dance(f,2); else if(F.wave) F.wave(f,2); else F.cheer(f); } }catch(e){} A.sfx(st.tipN%3===0?"jubel":"hallo"); if(st.tipN%3===1) A.sayQ(L("Hallo!","Hello!")); } }
  /* ---------- jedes Bild ---------- */
  function tick(dt,now){ if(!an()) return; const tag=S.phase==="day"||S.phase==="night", frei=tag&&!S.talk&&!S.paused&&!S.ko&&!S.room&&!S.mini;
    /* weghüpfende Buchstaben */
    for(const l of S.letters){ const h=l.hop; if(!h) continue; h.t+=dt/(h.d||.42); const k=Math.min(1,h.t), e=k*k*(3-2*k); l.m.position.x=h.x0+(h.x1-h.x0)*e; l.m.position.z=h.z0+(h.z1-h.z0)*e; l.m.position.y+=Math.sin(k*Math.PI)*(h.h||1.25); l.m.rotation.y+=dt*14*(1-k); l.ring.position.x=l.m.position.x; l.ring.position.z=l.m.position.z; if(k>=1) l.hop=null; }
    /* gesuchter Buchstabe: pulsieren, nach einer Weile Lichtstrahl */
    const key=(S.word||"")+"|"+S.idx; if(key!==st.ziel){ st.ziel=key; st.sucheT=0; st.falschZiel=0; st.gesagt=""; st.holT=.5; }
    if(st.holT>0&&frei&&!S.drive){ st.holT-=dt; if(st.holT<=0) insBild(); }
    const zb=frei?zielBuchstabe():null, G=strahl(); if(zb&&frei&&!S.drive) st.sucheT+=dt;
    if(zb){ const s=1+Math.sin(now/170)*.1; zb.m.scale.setScalar(s); if(st.puls&&st.puls!==zb) st.puls.m.scale.setScalar(1); st.puls=zb; } else if(st.puls){ st.puls.m.scale.setScalar(1); st.puls=null; }
    const zeig=!!zb&&st.sucheT>=hilfeAb(); if(G.visible!==zeig) G.visible=zeig;
    if(zeig){ G.position.set(zb.m.position.x,zb.by>2?zb.by-.9:0,zb.m.position.z); const hop=Math.abs(Math.sin(now/260))*.5; G.userData.p.position.y=2.6+hop; G.userData.sch.position.y=3.3+hop; G.rotation.y+=dt*1.5;
      if(st.gesagt!==key){ st.gesagt=key; if(!st.strahlGesagt||st.falschZiel>=2){ st.strahlGesagt=true; A.sayQ(L("Schau, dort leuchtet es!","Look, it's glowing over there!")); } } }
    /* Geschenk */
    if(S.phase==="day"&&frei&&!S.drive){ st.geschenkT-=dt; if(st.geschenkT<=0&&!st.geschenk){ const g=CFG().geschenkSek; st.geschenkT=rnd(g[0],g[1]); geschenkNeu(); } }
    const Gk=st.geschenk; if(Gk){ Gk.t+=dt; Gk.g.rotation.y+=dt*1.4; Gk.g.position.y=Math.abs(Math.sin(now/300))*.25; const pp=A.player.position; if(Math.hypot(Gk.g.position.x-pp.x,Gk.g.position.z-pp.z)<1.5&&!S.room) geschenkAuf(); else if(Gk.t>50||S.phase!=="day"){ A.poof(Gk.g.position,8); A.drop(Gk.g); st.geschenk=null; } }
    /* Ruhe: Hund setzt sich, Figur winkt ab und zu */
    const bew=Math.hypot(S.joy.x||0,S.joy.y||0)>.2||!!S.drive; st.ruheT=bew?0:st.ruheT+dt; const h=hund(); if(h&&h.sitz) h.sitz(st.ruheT>3.5&&!S.drive);
    if(st.ruheT>9&&frei&&!S.drive){ st.ruheT=2; const f=fig(); try{ if(f&&window.Figur&&Figur.wave) Figur.wave(f,2); }catch(e){} }
    if(!st.hallo&&S.phase==="day"){ st.hallo=true; setTimeout(()=>{ try{ const f=fig(); if(f&&window.Figur&&Figur.wave) Figur.wave(f,2.4); const hh=hund(); if(hh&&hh.freu) hh.freu(1.6); }catch(e){} },1400); } }
  function init(api){ A=api; T=api.T; S=api.S; st.serie=0; st.geschenk=null; st.strahl=null; st.puls=null; st.hallo=false; st.geschenkT=rnd(45,70); st.ruheT=0; st.sucheT=0; st.ziel=""; css(); hud();
    try{ fetch("config/myna-gespraech.json").then(r=>r.json()).then(g=>{ const w=(g.fragen||[]).find(f=>f.id==="witz"); st.witze=(w&&w.witze)||[]; }).catch(()=>{}); }catch(e){}
    /* kurzes Antippen der Welt (nicht Steuerkreis, nicht Knöpfe) */
    const R=api.root; R.addEventListener("pointerdown",e=>{ st.tap=(e.target&&e.target.tagName==="CANVAS")?{x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}:null; },true);
    R.addEventListener("pointerup",e=>{ const t=st.tap; st.tap=null; if(!t||t.id!==e.pointerId||performance.now()-t.t>380||Math.hypot(e.clientX-t.x,e.clientY-t.y)>14) return; try{ tipp(e.clientX,e.clientY); }catch(err){} },true); }
  window.Spass={init,tick,richtig,falsch,wortFertig,sichtWinkel,hud,an,konfetti,jubel,_st:st};
})();
