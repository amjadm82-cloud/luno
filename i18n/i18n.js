/* MynaLingua – Sprachen
   Texte: i18n/ui-<sprache>.json  (Schlüssel = deutscher Originaltext, Wert = Übersetzung)
   Wortlisten: i18n/words-<sprache>.json
   Sprache folgt dem Gerät, im Elternbereich umstellbar (localStorage "myna.lang"). */
(function(){
  const LANGS=["de","en"];
  let L=null; try{ L=new URLSearchParams(location.search).get("lang")||localStorage.getItem("myna.lang"); }catch(e){}
  if(LANGS.indexOf(L)<0){ const n=((navigator.languages&&navigator.languages[0])||navigator.language||"de").toLowerCase(); L=n.indexOf("de")===0?"de":"en"; }
  const I={lang:L, dict:{}, re:null, cache:new Map()};
  window.I18N=I; try{ document.documentElement.lang=L; }catch(e){}
  I.setLang=function(l){ try{ localStorage.setItem("myna.lang",l); }catch(e){} location.reload(); };
  I.speechLang=function(){ return L==="de"?"de-DE":"en-US"; };
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), hasL=/[A-Za-zÄÖÜäöüß]/;
  I.t=function(s){ if(s==null||!I.re) return s; s=String(s); if(!hasL.test(s)) return s; const c=I.cache.get(s); if(c!==undefined) return c;
    const tr=s.trim(); let out; if(Object.prototype.hasOwnProperty.call(I.dict,tr)) out=s.replace(tr,()=>I.dict[tr]); else out=s.replace(I.re,(m,pre,k)=>pre+I.dict[k]);
    if(I.cache.size>8000) I.cache.clear(); I.cache.set(s,out); return out; };
  async function get(f){ try{ const r=await fetch("i18n/"+f,{cache:"no-cache"}); if(!r.ok) throw 0; return await r.json(); }catch(e){ return null; } }
  I.ready=(async()=>{
    let [ui,words]=await Promise.all([get("ui-"+L+".json"),get("words-"+L+".json")]);
    if(!words) words=await get("words-de.json"); window.WL=words||{};
    const d={}; if(ui) for(const k in ui){ if(k[0]!=="_" && typeof ui[k]==="string" && ui[k]!==k) d[k]=ui[k]; } I.dict=d;
    const ks=Object.keys(d).sort((a,b)=>b.length-a.length);
    if(ks.length){ I.re=new RegExp("(^|[^\\p{L}\\p{N}]|(?=[^\\p{L}\\p{N}]))("+ks.map(esc).join("|")+")(?=$|[^\\p{L}\\p{N}])","gu"); start(); }
  })();
  function start(){
    const ATTR=["aria-label","placeholder","title"];
    const tx=n=>{ const v=n.nodeValue, o=I.t(v); if(o!==v) n.nodeValue=o; };
    const attrs=e=>{ for(const a of ATTR){ const v=e.getAttribute(a); if(v){ const o=I.t(v); if(o!==v) e.setAttribute(a,o); } } };
    const walk=r=>{ if(r.nodeType===3){ tx(r); return; } if(r.nodeType!==1||r.tagName==="SCRIPT"||r.tagName==="STYLE") return; attrs(r);
      const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const p=n.parentNode; if(p&&(p.tagName==="SCRIPT"||p.tagName==="STYLE")) continue; tx(n); }
      r.querySelectorAll("[aria-label],[placeholder],[title]").forEach(attrs); };
    const go=()=>{ walk(document.body); document.title=I.t(document.title);
      new MutationObserver(ms=>{ for(const m of ms){ if(m.type==="characterData") tx(m.target); else if(m.type==="attributes") attrs(m.target); else m.addedNodes.forEach(walk); } })
        .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR}); };
    if(document.body) go(); else addEventListener("DOMContentLoaded",go);
    /* Text auf Zeichenflächen (Schilder in 3D, Spiele-Anzeigen) */
    const P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
    if(P) ["fillText","strokeText","measureText"].forEach(f=>{ const o=P[f]; P[f]=function(t){ const a=[].slice.call(arguments); a[0]=I.t(t); return o.apply(this,a); }; });
  }
})();
