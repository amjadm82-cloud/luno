/* MynaLingua – Lernplan: geordnete Wörter statt Zufall
   - Wörter, Sätze und Laute aus i18n/words-<sprache>.json (LERNPLAN.eintraege)
   - wie Karten gemischt, keine Wiederholung innerhalb einer Runde, neue Wörter zuerst, bekannte gezielt zur Wiederholung
   - ein Wort "sitzt": X-mal richtig an Y verschiedenen Tagen (ab Stufe Z zusätzlich geschrieben) – Werte in config/spiel.json
   - nächste Stufe öffnet sich bei ca. 80 % sitzenden Wörtern; Fehler kommen mit Abstand wieder
   Fortschritt pro Kinderprofil im Speicher "lern". */
(async function(){
  await (window.I18N&&I18N.ready);
  const LP=(window.WL&&WL.LERNPLAN)||{eintraege:[],themen:[]}, CFG=Object.assign({richtigBisSitzt:3,verschiedeneTage:2,geschriebenAbStufe:3,geschriebenNoetig:1,stufeOffenAbProzent:80,fehlversucheBisLob:2,bonusAufgabeJedes:8,wiederholungTage:[1,3,7,14]},((window.MYNA_GAME||{}).lernen)||{});
  const GRATIS=Object.assign({woerter:10,stufen:[],spiel:"ryan"},((window.MYNA_GAME||{}).gratis)||{});
  const PID=(()=>{ try{ return JSON.parse(localStorage.getItem("luno.profile")||'""')||""; }catch(e){ return ""; } })(), KEY="luno."+(PID?PID+".":"")+"lern."+((window.I18N&&I18N.lang)||"de");
  const load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||null; }catch(e){ return null; } };
  let st=load()||{w:{},offen:[0,1],n:0};
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(st)); dispatchEvent(new Event("myna-progress")); }catch(e){} };
  const E=LP.eintraege||[], byId=new Map(E.map(e=>[e.id,e])), themen=(LP.themen||[]).map(t=>t.id);
  const today=()=>{ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
  const rec=id=>st.w[id]||(st.w[id]={ok:0,fail:0,days:[],due:0,wr:0});
  const premium=()=>!window.MYNA_STORE||!!(window.MynaFamily&&MynaFamily.premium&&MynaFamily.premium());
  /* Gratis: nur die ersten N Wörter (Standard 10) je Sprache */
  const freeIds=new Set(E.filter(e=>e.stufe===1&&!e.satz).sort((a,b)=>a.rang-b.rang).slice(0,GRATIS.woerter).map(e=>e.id));
  const allowed=e=>premium()||GRATIS.stufen.includes(e.stufe)||freeIds.has(e.id);
  function sitzt(e){ const r=st.w[e.id]; if(!r) return false; return r.ok>=CFG.richtigBisSitzt&&r.days.length>=CFG.verschiedeneTage&&(e.stufe<CFG.geschriebenAbStufe||r.wr>=CFG.geschriebenNoetig); }
  function stufeInfo(s){ const all=E.filter(e=>e.stufe===s); const ok=all.filter(sitzt).length; return {stufe:s,total:all.length,sitzt:ok,prozent:all.length?Math.round(ok/all.length*100):0}; }
  function checkUnlock(){ let neu=null; for(const s of [...st.offen].sort()){ const nx=s+1; if(st.offen.includes(nx)||!E.some(e=>e.stufe===nx)) continue; if(stufeInfo(s).prozent>=CFG.stufeOffenAbProzent){ st.offen.push(nx); neu=nx; } } return neu; }
  const aktuelleStufe=()=>Math.max(...st.offen.filter(s=>s>0&&E.some(e=>e.stufe===s)).concat([1]));
  let runde=new Set(), zug=0;
  function neueRunde(){ runde=new Set(); }
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  /* nächste Aufgabe: kind = "speak" (Wort oder Satz), "collect" (Wort zum Buchstaben-Sammeln, nur Buchstaben), "letter" (Laut) */
  function next(kind,opt){ opt=opt||{}; zug++; const now=Date.now();
    let pool=E.filter(e=>st.offen.includes(e.stufe)&&allowed(e)&&!runde.has(e.id));
    if(kind==="letter") pool=pool.filter(e=>e.stufe===0); else pool=pool.filter(e=>e.stufe>0);
    if(kind==="collect") pool=pool.filter(e=>!e.satz&&/^[A-Za-zÄÖÜäöüß]{2,9}$/.test(e.w)&&(!opt.maxLen||e.w.length<=opt.maxLen));
    if(kind==="speak"){ const seen=E.filter(e=>st.w[e.id]&&e.stufe>0).length; if(!(seen>=10&&Math.random()<.25)) pool=pool.filter(e=>!e.satz); else { const s=pool.filter(e=>e.satz); if(s.length) pool=s; } }
    if(!pool.length){ neueRunde(); pool=E.filter(e=>st.offen.includes(e.stufe)&&allowed(e)&&(kind==="letter"?e.stufe===0:e.stufe>0)&&(kind!=="collect"||(!e.satz&&/^[A-Za-zÄÖÜäöüß]{2,9}$/.test(e.w)))); }
    if(!pool.length) return null;
    const due=pool.filter(e=>{ const r=st.w[e.id]; return r&&r.due<=now&&!sitzt(e); });
    const neu=pool.filter(e=>!st.w[e.id]).sort((a,b)=>a.rang-b.rang);
    const offenW=pool.filter(e=>st.w[e.id]&&!sitzt(e));
    let pick=null;
    const bonus=CFG.bonusAufgabeJedes&&zug%CFG.bonusAufgabeJedes===0&&kind==="speak";
    if(bonus){ const b=E.filter(e=>e.stufe===aktuelleStufe()&&(e.satz||e.w.length>=7)&&allowed(e)&&!runde.has(e.id)); if(b.length) pick=Object.assign({},shuffle(b)[0],{bonus:true}); }
    if(!pick&&due.length&&(Math.random()<.45||!neu.length)) pick=shuffle(due)[0];
    if(!pick&&neu.length){ const win=neu.slice(0,Math.min(6,neu.length)); pick=shuffle(win)[0]; } /* neue Wörter der Reihe nach, im kleinen Fenster gemischt */
    if(!pick&&offenW.length) pick=shuffle(offenW)[0];
    if(!pick) pick=shuffle(pool)[0];
    runde.add(pick.id); return pick; }
  /* Ergebnis melden: ok=true richtig, false nicht geschafft; art "speak" oder "write" */
  function result(id,ok,art){ const e=byId.get(id); if(!e) return {}; const r=rec(id), war=sitzt(e);
    if(ok){ if(art==="write") r.wr++; else r.ok++; const d=today(); if(!r.days.includes(d)) r.days.push(d); if(r.days.length>8) r.days=r.days.slice(-8);
      const lv=Math.min(CFG.wiederholungTage.length-1,Math.max(0,r.ok-1)); r.due=Date.now()+CFG.wiederholungTage[lv]*864e5; }
    else { r.fail++; r.due=Date.now()+10*60e3; } /* Fehler kommen später wieder */
    st.n++; const neuStufe=checkUnlock(); save(); return {sitzt:sitzt(e),neuSitzt:!war&&sitzt(e),neueStufe:neuStufe}; }
  function stats(){ const s=aktuelleStufe(); return Object.assign(stufeInfo(s),{offen:st.offen.slice(),gelernt:Object.keys(st.w).length}); }
  function gratisFertig(){ if(premium()) return false; const fr=E.filter(e=>allowed(e)&&e.stufe>0&&!e.satz); return fr.length>0&&fr.every(e=>st.w[e.id]&&st.w[e.id].ok>0); }
  window.Lern={next,result,stats,neueRunde,sitzt:id=>{ const e=byId.get(id); return !!e&&sitzt(e); },eintrag:id=>byId.get(id),allowed,gratisFertig,config:CFG,_state:()=>st,_reset:()=>{ st={w:{},offen:[0,1],n:0}; save(); }};
  dispatchEvent(new Event("lern-ready"));
})();
