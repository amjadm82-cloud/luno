/* MynaLingua – Laute statt Buchstabennamen (Lautieren)
   - Jeder Buchstabe wird als Laut gesprochen – genau EINMAL, kurz und klar («m» statt «Emm», «s» statt «Ess»), über Lautschrift (IPA), nie gedehnt.
   - Laut-Gruppen zählen als EIN Laut: DE Sch, Ch, Ei, Au, Eu, Äu, Ie, Pf, Qu, Sp/St am Wortanfang; EN sh, ch, th, ck, ng, ee, oo, ai, oa, qu.
   - Für jeden Laut eine eigene Audiodatei (audio/<sprache>/laut-<name>.mp3, erzeugt mit tools/audio/make-audio.mjs über IPA);
     ohne Datei spricht die Gerätestimme den Ersatztext («m», «bö» …).
   - Elternbereich: Schalter «Buchstabennamen zusätzlich zeigen» (Standard: aus) → localStorage luno.namen
   Laut.say(c) · Laut.unitAt(word,i) · Laut.units(word) · Laut.hear(c) · Laut.namen() · Laut.LIST */
(function(){
  const lang=()=>(window.I18N&&window.I18N.lang)||"de";
  /* [Taste, Ersatztext für die Gerätestimme, IPA für die Audiodatei, Dateiname] */
  const DE={A:["a","aː"],B:["bö","bə"],C:["k","kə"],D:["dö","də"],E:["e","eː"],F:["f","f"],G:["gö","ɡə"],H:["h","h"],I:["i","iː"],J:["jö","jə"],K:["kö","kə"],L:["l","l"],M:["m","m"],N:["n","n"],O:["o","oː"],
    P:["pö","pə"],Q:["kw","kv"],R:["r","ʁ"],S:["s","s"],T:["tö","tə"],U:["u","uː"],V:["f","f"],W:["w","v"],X:["ks","ks"],Y:["ü","yː"],Z:["ts","ts"],"Ä":["ä","ɛː"],"Ö":["ö","øː"],"Ü":["ü","yː"],"ß":["s","s"],
    SCH:["sch","ʃ"],CH:["ch","ç"],EI:["ei","aɪ"],AU:["au","aʊ"],EU:["eu","ɔʏ"],"ÄU":["eu","ɔʏ"],IE:["ie","iː"],PF:["pf","pf"],QU:["kw","kv"],SP:["schp","ʃp"],ST:["scht","ʃt"]};
  const EN={A:["a","æ"],B:["buh","bə"],C:["k","k"],D:["duh","də"],E:["eh","ɛ"],F:["f","f"],G:["guh","ɡə"],H:["h","h"],I:["ih","ɪ"],J:["juh","dʒə"],K:["k","k"],L:["l","l"],M:["m","m"],N:["n","n"],O:["o","ɒ"],
    P:["puh","pə"],Q:["kw","kw"],R:["r","ɹ"],S:["s","s"],T:["tuh","tə"],U:["uh","ʌ"],V:["v","v"],W:["wuh","wə"],X:["ks","ks"],Y:["yuh","jə"],Z:["z","z"],
    SH:["sh","ʃ"],CH:["ch","tʃ"],TH:["th","θ"],CK:["k","k"],NG:["ng","ŋ"],EE:["ee","iː"],OO:["oo","uː"],AI:["ai","eɪ"],OA:["oa","oʊ"],QU:["kw","kw"]};
  const GROUPS={de:["SCH","ÄU","CH","EI","AU","EU","IE","PF","QU"],en:["SH","CH","TH","CK","NG","EE","OO","AI","OA","QU"]};
  const START={de:["SP","ST"],en:[]};
  const T=()=>lang()==="en"?EN:DE;
  const file=k=>"laut-"+k.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss");
  /* Wort in Laut-Einheiten zerlegen: [{s,e,k}] (s..e = Buchstaben-Index) */
  function units(word){ const w=String(word||"").toUpperCase(), L=lang(), out=[]; let i=0;
    while(i<w.length){ let k=null;
      if(i===0) for(const g of START[L]||[]) if(w.startsWith(g,i)&&w.length>2){ k=g; break; }
      if(!k) for(const g of GROUPS[L]||[]) if(w.startsWith(g,i)){ k=g; break; }
      /* «ch» nach a/o/u klingt anders, bleibt aber eine Gruppe; «ei»/«ie» nur, wenn nicht über Silbengrenze (einfach gehalten) */
      if(!k) k=w[i]; out.push({s:i,e:i+k.length-1,k}); i+=k.length; } return out; }
  const unitAt=(word,i)=>units(word).find(u=>i>=u.s&&i<=u.e)||{s:i,e:i,k:String(word||"")[i]||""};
  const entry=k=>T()[String(k).toUpperCase()]||null;
  const say=k=>{ const e=entry(k); return e?e[0]:String(k).toLowerCase(); };
  const audio=k=>"audio/"+lang()+"/"+file(String(k).toUpperCase())+".mp3";
  /* Erkennung: Laut-Varianten zusätzlich zu den Buchstabennamen */
  function hear(c){ const e=entry(c); if(!e) return []; const s=e[0]; const base=s.replace(/(.)\1+$/,"$1");
    const v=[s,base,base+base,base+base+base,"h"+base,base+"h",base+"e",base.replace(/ö$|uh$/,""),base.replace(/ö$/,"e"),base.replace(/ö$/,"a")];
    if(c.toUpperCase()==="S") v.push("ss","sss","zz","s"); if(c.toUpperCase()==="M") v.push("hm","mm","em"); if(c.toUpperCase()==="SCH") v.push("sh","shh","sch","schh");
    return [...new Set(v.filter(x=>x&&x.length))]; }
  const namen=()=>{ try{ return localStorage.getItem("luno.namen")==="1"; }catch(e){ return false; } };
  const setNamen=on=>{ try{ localStorage.setItem("luno.namen",on?"1":"0"); }catch(e){} };
  const LIST=()=>Object.keys(T()).map(k=>({k,say:T()[k][0],ipa:T()[k][1],file:file(k)}));
  window.Laut={say,units,unitAt,hear,audio,namen,setNamen,LIST,DE,EN,file};
})();
