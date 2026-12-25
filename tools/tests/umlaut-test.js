// 1.0.3: Spracherkennung tolerant für Umlaute – alle Lernwörter mit ä/ö/ü/ß gegen typische Erkenner-Ausgaben prüfen. node tools/tests/umlaut-test.js
const fs=require('fs'); const H=fs.readFileSync(__dirname+'/../../index.html','utf8');
const grab=re=>{ const m=H.match(re); if(!m) throw new Error('nicht gefunden '+re); return m[0]; };
const src=[grab(/function lrLev\(a,b\)\{[\s\S]*?return d\[m\]\[n\]; \}/), grab(/const nrm=t=>[^\n]*/), grab(/const phon=t=>[^\n]*/)].join('\n');
const W=JSON.parse(fs.readFileSync(__dirname+'/../../i18n/words-de.json','utf8'));
const words=new Set(); const add=w=>{ if(typeof w==='string'&&/[äöüÄÖÜß]/.test(w)&&!/\s/.test(w.trim())) words.add(w.trim()); };
(W.LERNPLAN&&W.LERNPLAN.eintraege||[]).forEach(e=>add(e.w)); (W.WORDS_SHORT||[]).forEach(add); (W.WORDS_LONG||[]).forEach(add); String(W.RG_WORDS||'').split(' ').forEach(s=>add((s.match(/^[A-Za-zÄÖÜäöüß]+/)||[''])[0]));
const talkOkSrc=grab(/function talkOk\(t,alts\)\{[\s\S]*?return false; \}/).replace(/^function talkOk/,'function talkOk');
const f=new Function('DE_LETTER','DE_WIE','LV','sentOk',src+'\n'+talkOkSrc+'\nreturn talkOk;')({}, {}, {}, ()=>false);
const variants=w=>{ const l=w.toLowerCase(); return { nfc:w, nfd:w.normalize('NFD'), ae:l.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss'), basis:l.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss'), e_statt_ae:l.replace(/ä/g,'e'), artikel:'das '+w, punkt:w+'.' }; };
let fail=[], n=0; for(const w of words){ const v=variants(w); for(const k in v){ n++; if(!f({text:w},[v[k]])) fail.push(w+' ← '+k+': '+v[k]); } }
const falsch=[['Hund','Hand'],['Mädchen','Märchen']].filter(([w,a])=>f({text:w},[a])).map(x=>x.join('≠'));
console.log(JSON.stringify({woerter:words.size,pruefungen:n,fehlgeschlagen:fail.slice(0,20),anzahlFehl:fail.length,beispiele:[...words].slice(0,12),zuNachsichtig:falsch},null,1));
