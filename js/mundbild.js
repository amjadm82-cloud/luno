/* MynaLingua – Mundbild-Hilfe (Lernhilfe, keine Therapie)
   Zeigt einen kurzen Clip „Schau mal, so geht's“, wenn ein Kind mehrmals am gleichen Laut scheitert (max. 1 pro Runde, jederzeit überspringbar),
   oder wenn es das Mund-Symbol antippt. Clips kommen nur lesend vom Server (config/spiel.json → mundbild.basisUrl).
   Ist die Funktion ausgeschaltet oder der Server nicht erreichbar, bleibt alles ausgeblendet. */
(async function(){
  await (window.I18N&&I18N.ready); const C=Object.assign({aktiv:false,basisUrl:"",fehlerBisClip:3,maxProRunde:1},((window.MYNA_GAME||{}).mundbild)||{});
  let MAP={}, ok=false, proRunde=0; const fails={};
  if(C.aktiv&&C.basisUrl&&(window.I18N&&I18N.lang)==="de"){ try{ MAP=await (await fetch("config/mundbild.json")).json(); }catch(e){}
    /* Erreichbarkeit einmal prüfen (Video-Metadaten laden) */
    ok=await new Promise(res=>{ const v=document.createElement("video"); v.muted=true; v.preload="metadata"; v.onloadedmetadata=()=>res(true); v.onerror=()=>res(false); setTimeout(()=>res(false),6000); v.src=C.basisUrl+(MAP.M||"MErkl")+".mp4"; }); }
  const keyFor=t=>{ if(!t) return null; const s=String(t.text||t); if(t.letter||s.length===1) return MAP[s.toUpperCase()]?s.toUpperCase():null;
    const w=s.toLowerCase(); if(w.startsWith("sch")&&MAP.sch) return "sch"; const syl=w.slice(0,2); if(MAP[syl]) return syl; return MAP[w[0].toUpperCase()]?w[0].toUpperCase():null; };
  function show(key,onDone){ const name=MAP[key]; if(!name){ onDone&&onDone(0); return; } const t0=performance.now();
    const d=document.createElement("div"); d.style.cssText="position:fixed;inset:0;z-index:9600;background:#0b1640e6;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;font:900 1.4rem Nunito,sans-serif;color:#fff8ea";
    d.innerHTML='<div>👄 '+(I18N.t("Schau mal, so geht's"))+'</div><video playsinline autoplay style="max-width:90vw;max-height:60vh;border-radius:20px;background:#000"></video><button style="font:900 1.2rem Nunito,sans-serif;border:0;border-radius:16px;padding:12px 22px;background:#ffd36e;color:#2a2160">⏭️ '+I18N.t("Weiter")+'</button>';
    document.body.append(d); const v=d.querySelector("video"); v.src=C.basisUrl+name+".mp4";
    const end=()=>{ if(!d.isConnected) return; d.remove(); onDone&&onDone((performance.now()-t0)/1000); }; v.onended=()=>setTimeout(end,600); v.onerror=end; d.querySelector("button").onclick=end; }
  window.Mundbild={ available:()=>ok, keyFor, show, neueRunde(){ proRunde=0; },
    /* Fehlversuch melden: true = jetzt Clip zeigen */
    fehler(t){ const k=keyFor(t); if(!ok||!k) return false; fails[k]=(fails[k]||0)+1; if(fails[k]>=C.fehlerBisClip&&proRunde<C.maxProRunde){ fails[k]=0; proRunde++; return k; } return false; } };
})();
