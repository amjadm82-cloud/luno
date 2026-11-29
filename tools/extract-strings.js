// Sammelt alle sichtbaren deutschen Texte aus index.html (Grundlage für i18n/ui-*.json)
// node tools/extract-strings.js [ausgabe.json]  → [[text, erste Zeile], ...]
const fs=require('fs'); const src=fs.readFileSync(__dirname+'/../index.html','utf8');
const out=new Map(); const lineOf=i=>src.slice(0,i).split('\n').length;
const looksText=s=>{ s=s.trim(); if(s.length<2) return false; if(!/[a-zäöüß]/i.test(s)) return false;
  if(/^[#.\[]|^[a-z-]+(:|$)|^(https?:|data:|vendor\/|i18n\/|rg[-.]|ld-|lr-|fly-)/.test(s)) return false;
  if(/^[a-z][a-zA-Z0-9_]*$/.test(s)) return false;
  if(/[{};=]|=>|\$\{|^\s*<|px\b|rgba?\(|#[0-9a-f]{3}|\\[dswb]|\(\?/i.test(s) && !/[äöüÄÖÜß]/.test(s)) return false;
  if(/^\(|\[A-Z|\\p\{/.test(s)) return false;
  return /[A-ZÄÖÜ][a-zäöüß]|[äöüß]|\b(der|die|das|und|ist|ein|eine|du|ich|mit|für|nicht|noch|sag|tippe|zurück|los)\b/i.test(s); };
const add=(s,i)=>{ s=s.replace(/\s+/g,' ').trim(); if(looksText(s)&&!out.has(s)) out.set(s,lineOf(i)); };
const LIT=/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
const split=(s,i,d=0)=>{ s.split(/<[^>]+>|\$\{[^}]*\}/).forEach(x=>add(x,i)); if(d<3) for(const e of s.matchAll(/\$\{([^}]*)\}/g)) for(const m of e[1].matchAll(LIT)) split(m[1]??m[2]??m[3]??'',i,d+1); };
const js=src.indexOf('<script src="i18n');
for(const m of src.slice(js).matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)){ split(m[1]??m[2]??m[3]??'',js+m.index); }
const html=src.slice(0,js); for(const m of html.matchAll(/>([^<>]+)</g)) add(m[1],m.index); for(const m of html.matchAll(/(?:aria-label|placeholder|title)="([^"]+)"/g)) add(m[1],m.index);
const arr=[...out].sort((a,b)=>a[1]-b[1]); fs.writeFileSync(process.argv[2]||'/tmp/strings.json',JSON.stringify(arr)); console.log(arr.length);
// Fehlende Übersetzungen anzeigen: node tools/extract-strings.js /tmp/s.json en
if(process.argv[3]){ const d=JSON.parse(fs.readFileSync(__dirname+'/../i18n/ui-'+process.argv[3]+'.json','utf8')); const miss=arr.filter(([s])=>!(s in d)); console.log('ohne Übersetzung:',miss.length); miss.forEach(([s,l])=>console.log(l,s.slice(0,120))); }
