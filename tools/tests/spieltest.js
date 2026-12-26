// MynaLingua – automatischer Spiel-Test vor jedem Release (spielt wie ein Kind 6–8 auf mehreren simulierten Geräten).
// Prüft und belegt mit Screenshots: Safe Area/Statusleiste, überlappende Anzeigen, Steckenbleiben (in alle Richtungen laufen),
// Hund folgt, Buchstaben in der Nähe, Einkaufspause, Elternbereich, Sprachausgabe je Spiel, Konsolen-Fehler, Bildrate.
// Ergebnis: <OUT>/bericht.json + bericht.md + Screenshots; Exit-Code 1 bei Fehlern (blockiert den Release).
// Start: Server auf 127.0.0.1:8805 (python3 -m http.server 8805), node mockfb_srv.js, node peer-srv.js; dann  node spieltest.js [OUT]
const { chromium } = require('playwright'); const fs=require('fs');
const OUT=process.argv[2]||'/home/claude/work/spieltest'; fs.mkdirSync(OUT,{recursive:true});
const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8'); const THREE_JS=__dirname+'/three/node_modules/three/build/three.min.js';
const GER_ALL=[['iphone-dynamic-island',393,852,59,34,0,0],['iphone-se',375,667,20,0,0,0],['ipad',820,1180,24,20,0,0],['android-handy',412,915,32,24,0,0],['android-tablet',1280,800,28,24,0,0]];
const GER=process.env.NUR?GER_ALL.filter(g=>process.env.NUR.split(',').includes(g[0])):GER_ALL;
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const B={zeit:new Date().toISOString(),geraete:{},sprache:{},fehler:[]}; const fehl=(g,t)=>B.fehler.push(g+': '+t);
 const neuerKontext=async(g,store)=>{ const [name,w,h,t,u,l,r]=g; const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',x=>x.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',x=>x.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/**',x=>x.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(THREE_JS,'utf8')}));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|cdnjs)/,x=>x.abort());
  await ctx.addInitScript(([t,u,l,r,store])=>{ if(store) window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({auto:false,name:'Ryan',age:7}));
   window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; window.__SA={t,u,l,r};
   const css=`:root{--safe-area-inset-top:${t}px!important;--safe-area-inset-bottom:${u}px!important;--safe-area-inset-left:${l}px!important;--safe-area-inset-right:${r}px!important}`;
   const add=()=>{ const st=document.createElement('style'); st.textContent=css; (document.head||document.documentElement).appendChild(st); }; if(document.documentElement) add(); else document.addEventListener('readystatechange',add,{once:true});
   window.__datei=0; const op=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ if(/^blob:/.test(this.src)) window.__datei++; return op.call(this); };
   class FakeSR{ start(){ setTimeout(()=>{ const S=window.__rg, tk=S&&S.talk; const w=tk?(tk.letter?tk.text.toLowerCase():tk.text.toLowerCase()):'hallo'; const res=[[{transcript:w}]]; res[0].isFinal=true; this.onstart&&this.onstart(); this.onresult&&this.onresult({results:res}); this.onend&&this.onend(); },400); } stop(){} abort(){} }
   window.SpeechRecognition=window.webkitSpeechRecognition=FakeSR; },[t,u,l,r,store]);
  const p=await ctx.newPage(); p.__err=[]; p.on('pageerror',e=>p.__err.push(e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/net::|Failed to load resource|peerjs|ERR_FAILED/i.test(m.text())) p.__err.push(m.text().slice(0,160)); });
  return {ctx,p}; };
 // In Sperrzonen (Statusleiste, Home-Indikator, Seiten) ragende, sichtbare Bedienelemente/Texte
 const zone=p=>p.evaluate(()=>{ const {t,u,l,r}=window.__SA, W=innerWidth,H=innerHeight, bad=[];
   for(const el of document.querySelectorAll('button,a,input,select,h1,h2,h3,.pill,.rg-word,.rg-time,.rg-taler,.rg-bars,.rg-info,.rg-mini')){ const s=getComputedStyle(el); if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0) continue;
     if(el.closest('.myna-ov')&&el.closest('.myna-ov').scrollHeight>el.closest('.myna-ov').clientHeight+4) continue; /* scrollbarer Inhalt darf am Rand weiterlaufen */
     const q=el.getBoundingClientRect(); if(q.width<2||q.height<2||q.bottom<0||q.top>H) continue;
     if(q.top<t-.5||q.bottom>H-u+.5||q.left<l-.5||q.right>W-r+.5) bad.push((el.id||el.className||el.tagName).toString().slice(0,24)+' @'+Math.round(q.top)+'/'+Math.round(q.left)); }
   return bad.slice(0,6); });
 // Überlappende Anzeigen in der Block-Welt (paarweise)
 const ueberlapp=p=>p.evaluate(()=>{ const sel=['#rg-word','.rg-time','#rg-taler','#rg-bars','#rg-info','#rg-hearts','#rg-dog','#rg-myna','#rg-unstuck','#rg-wish','#rg-help','#rg-close','#rg-mic','#rg-jump','#rg-sword','#rg-joy','#rg-minimap','#rg-boost'];
   const R=sel.map(s=>{ const e=document.querySelector(s); if(!e) return null; const c=getComputedStyle(e); if(c.display==='none'||c.visibility==='hidden'||e.hidden) return null; const q=e.getBoundingClientRect(); return q.width>2&&q.height>2?{s,q}:null; }).filter(Boolean);
   const out=[]; for(let i=0;i<R.length;i++) for(let j=i+1;j<R.length;j++){ const a=R[i].q,c=R[j].q; const ox=Math.min(a.right,c.right)-Math.max(a.left,c.left), oy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top); if(ox>6&&oy>6) out.push(R[i].s+'×'+R[j].s); } return out; });
 const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.jpg`,type:'jpeg',quality:65});
 for(const g of GER){ const name=g[0], E=B.geraete[name]={};
  // 1) Start + Elternbereich + Paywall (Store-Version)
  { const {ctx,p}=await neuerKontext(g,true); await p.goto('http://127.0.0.1:8805/?lang=de'); await W(1800);
    await p.waitForSelector('#btn-fig',{timeout:8000}).catch(()=>{}); await W(1700);   /* Bild der Figur + Knöpfe «Meine Figur»/Album sind dann da */
    E.start=await zone(p); await shot(p,name+'-1-start'); if(E.start.length) fehl(name,'Start: Safe Area '+E.start.join(', '));
    // 1.0.4: Startbildschirm – Sprechblase vollständig lesbar (Text nicht über der Figur), Figur passt in den Platz, Knöpfe antippbar
    E.startBild=await p.evaluate(()=>{ const q=s=>document.querySelector(s), st=q('#stage'), bu=q('#bubble'); if(!st||!bu) return null;
      const frei=sel=>{ const e=q(sel); if(!e) return null; const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return !!t&&(t===e||e.contains(t)); };
      const g=document.createRange(); g.selectNodeContents(bu); const t=g.getBoundingClientRect(), r=bu.getBoundingClientRect();
      return {text:t.bottom<=r.bottom-4&&t.top>=r.top+4,passt:st.scrollHeight<=st.clientHeight+2,figur:frei('#btn-fig'),album:frei('#btn-album'),mikro:frei('#mic')}; });
    if(E.startBild){ if(!E.startBild.text) fehl(name,'Start: Text läuft aus der Sprechblase'); if(!E.startBild.passt) fehl(name,'Start: Figur und Sprechblase passen nicht in den Platz');
      if(E.startBild.figur===false) fehl(name,'Start: Knopf «Meine Figur» verdeckt'); if(E.startBild.album===false) fehl(name,'Start: Album-Knopf verdeckt'); if(E.startBild.mikro===false) fehl(name,'Start: Mikrofon-Knopf verdeckt'); }
    try{ await p.evaluate(()=>MynaFamily.parentsArea()); await p.waitForSelector('.myna-ov',{timeout:8000}); await W(700); E.eltern=await zone(p); await shot(p,name+'-2-eltern'); if(E.eltern.length) fehl(name,'Elternbereich: '+E.eltern.join(', ')); }catch(e){ fehl(name,'Elternbereich öffnet nicht'); }
    try{ await p.evaluate(()=>document.querySelectorAll('.myna-ov').forEach(o=>o.remove())); await p.evaluate(()=>MynaFamily.paywall()); await p.waitForSelector('.myna-tier',{timeout:8000}); await W(500); E.paywall=await zone(p); await shot(p,name+'-3-paywall'); if(E.paywall.length) fehl(name,'Paywall: '+E.paywall.join(', ')); }catch(e){ fehl(name,'Paywall öffnet nicht'); }
    if(p.__err.length) fehl(name,'Konsole (Start/Eltern): '+p.__err.slice(0,3).join(' | ')); await ctx.close(); }
  // 2) Block-Welt spielen
  { const {ctx,p}=await neuerKontext(g,false); await p.goto('http://127.0.0.1:8805/?lang=de'); await W(1500);
    try{ await p.click('#btn-games',{timeout:8000}); await p.click('.game[data-game="ryan"]'); await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000});
      await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg&&window.__rg.phase==='day',null,{timeout:25000});
      await p.evaluate(()=>document.querySelectorAll('.mf-ov,.ws-ov').forEach(e=>e.remove())); await W(6500);
      E.welt={zone:await zone(p),ueberlapp:await ueberlapp(p)}; await shot(p,name+'-4-blockwelt');
      if(E.welt.zone.length) fehl(name,'Block-Welt Safe Area: '+E.welt.zone.join(', ')); if(E.welt.ueberlapp.length) fehl(name,'Block-Welt überlappt: '+E.welt.ueberlapp.join(', '));
      // Buchstaben in der Nähe
      E.buchstaben=await p.evaluate(()=>{ const S=window.__rg, pp=S.player.position, nd=S.word[S.idx]; const d=S.letters.map(l=>Math.hypot(l.m.position.x-pp.x,l.m.position.z-pp.z)); const g=S.letters.filter(l=>l.ch===nd).map(l=>Math.hypot(l.m.position.x-pp.x,l.m.position.z-pp.z));
        return {anzahl:S.letters.length,naechster:+Math.min(...d).toFixed(1),gesucht:nd,gesuchtDist:g.length?+Math.min(...g).toFixed(1):null}; });
      if(E.buchstaben.anzahl<10) fehl(name,'zu wenige Buchstaben: '+E.buchstaben.anzahl); if(E.buchstaben.gesuchtDist==null||E.buchstaben.gesuchtDist>14) fehl(name,'gesuchter Buchstabe zu weit weg: '+E.buchstaben.gesuchtDist);
      // 1.0.5: runde Figur wie in 1.0.3 + Hund mit Skelett (1.0.4), gesuchter Buchstabe im Bild, falscher Buchstabe ohne Strafe, Tagesziel-Anzeige, Musik
      E.neu=await p.evaluate(async()=>{ const S=window.__rg, W=ms=>new Promise(r=>setTimeout(r,ms)), cam=S.dbg.camera, nd=S.word[S.idx];
        const imBild=()=>S.letters.some(l=>{ if(l.ch!==S.word[S.idx]) return false; const v=l.m.position.clone().project(cam); return v.z<1&&Math.abs(v.x)<.9&&Math.abs(v.y)<.9; });
        const r={figur:!!(S.dbg.fig&&S.dbg.fig()&&!S.dbg.fig().neu),hund:!!(window.Hund3D&&Hund3D.ok()),imBild:imBild(),ziel:!!document.querySelector('#rg-hearts.sp'),musik:window.Klang?Klang._dbg():null};
        const f=S.letters.find(l=>l.ch!==nd&&l.by<2); if(f){ const n0=S.letters.length, w0=S.wrong, pp=S.player.position, alt={x:pp.x,z:pp.z}; pp.x=f.m.position.x; pp.z=f.m.position.z; await W(450); r.falsch={gezaehlt:S.wrong>w0,bleibt:S.letters.length>=n0&&S.letters.includes(f),pause:!!document.querySelector('.rg-ko')}; pp.x=alt.x; pp.z=alt.z; await W(900); }
        r.imBildDanach=imBild(); return r; });
      if(!E.neu.figur) fehl(name,'Figur ist nicht die runde Figur aus 1.0.3 (Ryans Wunsch, 1.0.5)'); if(!E.neu.hund) fehl(name,'neuer Hund (Skelett) nicht aktiv'); if(!E.neu.imBild&&!E.neu.imBildDanach) fehl(name,'gesuchter Buchstabe nicht im Bild'); if(!E.neu.ziel) fehl(name,'Tagesziel-Anzeige fehlt');
      if(E.neu.falsch&&(!E.neu.falsch.gezaehlt||!E.neu.falsch.bleibt||E.neu.falsch.pause)) fehl(name,'falscher Buchstabe: '+JSON.stringify(E.neu.falsch)); if(!E.neu.musik||!E.neu.musik.lied) fehl(name,'Musik läuft nicht: '+JSON.stringify(E.neu.musik));
      // Hund mitnehmen, in alle Richtungen laufen (Steckenbleiben?)
      await p.evaluate(()=>{ if(!window.__rg.dogOn) document.querySelector('#rg-dog').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }); /* 1.0.4: der Hund kommt von Anfang an mit */
      const lauf={}; for(const [n,x,y] of [['vor',0,-1],['rechts',1,0],['zurueck',0,1],['links',-1,0],['diagonal',.7,-.7]]){
        const a=await p.evaluate(([x,y])=>{ const S=window.__rg; S.joy={x,y}; return {x:S.player.position.x,z:S.player.position.z}; },[x,y]); await W(3000);
        const e=await p.evaluate(()=>{ const S=window.__rg; const q={x:S.player.position.x,z:S.player.position.z}; S.joy={x:0,y:0}; return q; }); lauf[n]=+Math.hypot(e.x-a.x,e.z-a.z).toFixed(1); await W(300); }
      E.laufen=lauf; for(const k in lauf) if(lauf[k]<1.5) fehl(name,'steckt fest beim Laufen «'+k+'» ('+lauf[k]+' m in 3 s)');
      await W(2500); E.hund=await p.evaluate(()=>{ const S=window.__rg; const d=S.dbg.dog; return {an:!!S.dogOn,abstand:d?+Math.hypot(d.position.x-S.player.position.x,d.position.z-S.player.position.z).toFixed(1):null}; });
      if(!E.hund.an) fehl(name,'Hund-Schalter wirkt nicht'); else if(E.hund.abstand!=null&&E.hund.abstand>9) fehl(name,'Hund folgt nicht ('+E.hund.abstand+' m)');
      // 1.0.4: nach dem Aussteigen aus einem Auto heisst der Knopf wieder «Fangen» (nie «Schlagen»/Schwert)
      E.auto=await p.evaluate(async()=>{ const S=window.__rg, W=ms=>new Promise(r=>setTimeout(r,ms)), t=()=>document.querySelector('#rg-sword').textContent; if(!S.cars||!S.cars[0]||!S.enterCar||!S.exitCar) return null;
        const vor=t(); S.enterCar(S.cars[0]); await W(900); const drin=t(), fuhr=!!S.drive; S.exitCar(true); await W(900); return {vor,drin,fuhr,danach:t()}; });
      if(E.auto&&(!E.auto.fuhr||E.auto.danach!==E.auto.vor||/Schlagen|⚔/.test(E.auto.danach))) fehl(name,'Knopf nach dem Aussteigen aus dem Auto: '+JSON.stringify(E.auto));
      // 1.0.5: Kamera in Gebäuden (Ryan) – in jedem Laden in der Mitte und mit der Wand im Rücken der Kamera: Kamera im Raum, Figur ganz im Bild, gut sichtbar, nicht von der Decke senkrecht herab
      E.kamera=await p.evaluate(async()=>{ const S=window.__rg, W=ms=>new Promise(r=>setTimeout(r,ms)), T=THREE, cam=S.dbg.camera, out={}; if(!window.Welt2||!Welt2.rooms) return null;
        const weg=()=>document.querySelectorAll('.ws-ov,.rg-shop,.pf-ov,.mf-ov').forEach(e=>e.remove());
        const mess=()=>{ const pp=S.player.position, R=S.room, f=new T.Vector3(pp.x,pp.y,pp.z).project(cam), h=new T.Vector3(pp.x,pp.y+1.7,pp.z).project(cam), c=cam.position;
          return {anteil:+(Math.abs(h.y-f.y)/2*100).toFixed(1),imBild:f.z<1&&Math.abs(f.x)<1&&Math.abs(h.y)<1.03&&Math.abs(f.y)<1.03,imRaum:!!R&&Math.abs(c.x-R.x)<=R.W/2&&Math.abs(c.z-R.z)<=R.D/2&&c.y<=R.H&&c.y>=0,horiz:+Math.hypot(c.x-pp.x,c.z-pp.z).toFixed(1)}; };
        const hin=(lx,lz)=>{ const R=S.room; for(let r=0;r<=4;r+=.4) for(let a=0;a<6.3;a+=.5){ const x=R.x+lx+Math.cos(a)*r, z=R.z+lz+Math.sin(a)*r; if(R.free(x,0,z)){ S.player.position.set(x,0,z); S.vy=0; S.onGround=true; S.yaw=0; S.joy={x:0,y:0}; return true; } } return false; };
        for(const id of Object.keys(Welt2.rooms)){ if(id==='stadion'||id==='duell') continue; Welt2.enter(id); await W(2700); weg(); if(!S.room){ out[id]={fehler:'nicht betreten'}; continue; } const R=S.room, o=out[id]={};
          if(hin(0,0)){ await W(2000); o.mitte=mess(); } if(hin(2.5,R.D/2-1.2)){ await W(2800); o.wand=mess(); }
          Welt2.leave(true); await W(1700); weg(); }
        return out; });
      if(E.kamera) for(const [id,o] of Object.entries(E.kamera)){ if(o.fehler){ fehl(name,'Kamera im Gebäude «'+id+'»: '+o.fehler); continue; }
        for(const ort of ['mitte','wand']){ const m=o[ort]; if(!m) continue; const wo='Kamera im Gebäude «'+id+'» ('+(ort==='mitte'?'Mitte':'an der Wand')+')';
          if(!m.imRaum) fehl(name,wo+': Kamera steht ausserhalb des Raums'); if(!m.imBild) fehl(name,wo+': Figur nicht ganz im Bild'); if(m.anteil<12) fehl(name,wo+': Figur zu klein ('+m.anteil+' % der Bildhöhe)'); if(m.anteil>48) fehl(name,wo+': Figur zu gross ('+m.anteil+' %)'); if(m.horiz<1.5) fehl(name,wo+': Kamera schaut senkrecht von oben'); } }
      // 1.0.5: rund ums Zuhause steht kein unsichtbares Hindernis (früher lagen die festen Zellen der 5 Gegenden am Welt-Ursprung)
      E.ursprung=await p.evaluate(()=>{ /* Platz rund ums Zuhause (ohne die Läden an der Strasse): hier stand bis 1.0.4 der unsichtbare Berg der Gegenden */ const S=window.__rg, st=S.dbg.siteSolid; let n=0; for(let x=-8;x<=8;x++) for(let z=-12;z<=12;z++) for(let y=0;y<=15;y++) if(st.has(x+','+y+','+z)) n++; return n; });
      if(E.ursprung>0) fehl(name,'unsichtbare Hindernisse rund ums Zuhause: '+E.ursprung+' feste Zellen');
      // 1.0.5: Mikrofon-Wächter und Ruhe fürs Mikrofon sind geladen (die Abläufe prüft sMikro.js)
      E.mikro=await p.evaluate(()=>({waechter:!!(window.Mikro&&Mikro.fertig&&Mikro.bericht),ruhe:!!(window.Klang&&Klang.ruhe&&Klang.ruhig),sr:!!(window.SpeechRecognition&&SpeechRecognition.__mikro)||!window.SpeechRecognition}));
      if(!E.mikro.waechter||!E.mikro.ruhe||!E.mikro.sr) fehl(name,'Mikrofon-Wächter nicht geladen: '+JSON.stringify(E.mikro));
      // Einkaufspause und danach weiterlaufen
      await p.evaluate(()=>window.__rg.setPhase('shop')); await W(2500); const s0=await p.evaluate(()=>{ const S=window.__rg; S.joy={x:0,y:-1}; return {x:S.player.position.x,z:S.player.position.z}; }); await W(3000);
      const s1=await p.evaluate(()=>{ const S=window.__rg; S.joy={x:0,y:0}; return {x:S.player.position.x,z:S.player.position.z}; }); E.einkauf=+Math.hypot(s1.x-s0.x,s1.z-s0.z).toFixed(1); await shot(p,name+'-5-einkaufspause');
      if(E.einkauf<1.5) fehl(name,'nach der Einkaufspause bewegt sich die Figur nicht ('+E.einkauf+' m)');
      E.fps=await p.evaluate(()=>window.__rgFps||null); E.qualitaet=await p.evaluate(()=>window.__rgQual||0);
      E.sprache=await p.evaluate(()=>({dateien:window.__datei,fehlend:(window.MYNA_TTS_MISSING||[]).map(m=>m.text).filter(t=>!/^ryan$/i.test(t)).slice(0,8)}));
      if(!E.sprache.dateien) fehl(name,'Block-Welt: keine Sprachausgabe');
    }catch(e){ fehl(name,'Block-Welt: '+e.message.split('\n')[0].slice(0,100)); await shot(p,name+'-4-blockwelt-fehler').catch(()=>{}); }
    if(p.__err.length) fehl(name,'Konsole (Block-Welt): '+p.__err.slice(0,3).join(' | ')); await ctx.close(); }
 }
 // 3) Sprachausgabe in allen Spielen (Tablet)
 for(const spiel of (process.env.OHNE_SPRACHE?[]:['laender','lese','ballons','flug','karussell','lauf','robo','mynalauf','rennen'])){ const {ctx,p}=await neuerKontext(GER[GER.length-1],false);
  try{ await p.goto('http://127.0.0.1:8805/?lang=de'); await W(1500); await p.evaluate(()=>{ window.__datei=0; }); await p.click('#btn-games'); await p.click(`.game[data-game="${spiel}"]`,{timeout:5000}); await W(spiel==='mynalauf'||spiel==='rennen'?9000:6500);
    const r=await p.evaluate(()=>({dateien:window.__datei,fehlend:(window.MYNA_TTS_MISSING||[]).map(m=>m.text).filter(t=>!/^ryan$/i.test(t))})); B.sprache[spiel]=r; await shot(p,'spiel-'+spiel);
    if(!r.dateien) fehl('spiel '+spiel,'keine Sprachausgabe'); if(p.__err.length) fehl('spiel '+spiel,'Konsole: '+p.__err.slice(0,2).join(' | ')); }
  catch(e){ fehl('spiel '+spiel,e.message.split('\n')[0].slice(0,80)); }
  await ctx.close(); }
 fs.writeFileSync(OUT+'/bericht.json',JSON.stringify(B,null,1));
 const md=['# MynaLingua – Spiel-Test '+B.zeit,'',B.fehler.length?'## ❌ Gefunden ('+B.fehler.length+')':'## ✅ Keine Fehler gefunden','',...B.fehler.map(f=>'- '+f),'','## Geräte','',
   '| Gerät | Buchstaben (nah/gesucht) | Laufen m/3 s (vor/re/zu/li) | Hund | Einkaufspause | Sprachdateien |','|---|---|---|---|---|---|',
   ...Object.entries(B.geraete).map(([g,e])=>`| ${g} | ${e.buchstaben?e.buchstaben.anzahl+' / '+e.buchstaben.gesuchtDist+' m':'–'} | ${e.laufen?[e.laufen.vor,e.laufen.rechts,e.laufen.zurueck,e.laufen.links].join(' / '):'–'} | ${e.hund?e.hund.abstand+' m':'–'} | ${e.einkauf!=null?e.einkauf+' m':'–'} | ${e.sprache?e.sprache.dateien:'–'} |`),
   '','## Sprachausgabe je Spiel','',...Object.entries(B.sprache).map(([s,r])=>`- ${s}: ${r.dateien} Myna-Dateien${r.fehlend.length?' · Gerätestimme für: '+r.fehlend.join(', '):''}`),
   '','Hinweis: Bildrate im Test-Browser ohne Grafikkarte nicht aussagekräftig (Messung auf dem Gerät: window.__rgFps).'];
 fs.writeFileSync(OUT+'/bericht.md',md.join('\n')); console.log(md.join('\n')); await b.close(); process.exit(B.fehler.length?1:0); })();
