// Erzeugt für jedes Wort, jeden Satz und jeden Laut des Lernplans eine Audiodatei in guter Stimmqualität (Google Cloud Text-to-Speech, Chirp 3 HD).
// Einmalig auf dem eigenen Rechner ausführen – der Schlüssel kommt NIE ins Repository:
//   GOOGLE_TTS_KEY=… node tools/audio/make-audio.mjs de      (bzw. en)
// Ergebnis: audio/<sprache>/*.mp3 und audio/manifest-<sprache>.json (das Spiel spielt diese Dateien, sonst Gerätestimme)
import fs from "fs"; import path from "path"; import vm from "vm"; import { fileURLToPath } from "url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../.."), lang=process.argv[2]||"de", key=process.env.GOOGLE_TTS_KEY;
if(!key){ console.error("Bitte GOOGLE_TTS_KEY setzen."); process.exit(1); }
const VOICE={de:{languageCode:"de-DE",name:"de-DE-Chirp3-HD-Leda"},en:{languageCode:"en-GB",name:"en-GB-Chirp3-HD-Leda"}}[lang];
const W=JSON.parse(fs.readFileSync(path.join(root,`i18n/words-${lang}.json`),"utf8")), E=W.LERNPLAN.eintraege;
const norm=t=>String(t).toLowerCase().replace(/[^\p{L}\p{N} ]/gu,"").replace(/\s+/g," ").trim();
const man={}; fs.mkdirSync(path.join(root,"audio",lang),{recursive:true});
for(const e of E){ if(e.stufe===0) continue; /* Laute: siehe unten (eigene Dateien über IPA) */ const out=path.join(root,e.audio); const text=e.stufe===0?(W.DE_LETTER[e.w]||e.w):e.w;
  if(!fs.existsSync(out)){ const r=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize?key="+key,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({input:{text},voice:VOICE,audioConfig:{audioEncoding:"MP3",speakingRate:e.satz?0.9:0.85}})});
    if(!r.ok){ console.error("Fehler",e.w,r.status,await r.text()); continue; } const j=await r.json(); fs.writeFileSync(out,Buffer.from(j.audioContent,"base64")); console.log("✓",e.w); }
  man[norm(e.stufe===0?(W.DE_LETTER[e.w]||e.w):e.w)]=e.audio; if(e.stufe===0) man[norm(e.w)]=e.audio; }
fs.writeFileSync(path.join(root,`audio/manifest-${lang}.json`),JSON.stringify(man,null,1)); console.log("Fertig:",Object.keys(man).length,"Einträge");

/* Laute (Lautieren): jede Laut-Datei über SSML <phoneme> (IPA) mit einer Neural2-Stimme (unterstützt IPA); Ersatztext, falls IPA abgelehnt wird */
const ctx={window:{},console}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root,"js/laute.js"),"utf8"),ctx); const LT=ctx.window.Laut[lang==="en"?"EN":"DE"];
const LV={de:{languageCode:"de-DE",name:process.env.LAUT_VOICE||"de-DE-Neural2-F"},en:{languageCode:"en-GB",name:process.env.LAUT_VOICE||"en-GB-Neural2-A"}}[lang];
for(const [k,[say,ipa]] of Object.entries(LT)){ const rel=`audio/${lang}/${ctx.window.Laut.file(k)}.mp3`, out=path.join(root,rel);
  if(!fs.existsSync(out)){ let ok=false;
    for(const input of [{ssml:`<speak><prosody rate="slow"><phoneme alphabet="ipa" ph="${ipa}">${say}</phoneme></prosody></speak>`},{text:say}]){
      const r=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize?key="+key,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({input,voice:LV,audioConfig:{audioEncoding:"MP3",speakingRate:.8}})});
      if(r.ok){ const j=await r.json(); fs.writeFileSync(out,Buffer.from(j.audioContent,"base64")); ok=true; console.log("✓ Laut",k,input.ssml?"(IPA)":"(Text)"); break; } else console.error("Laut",k,r.status,(await r.text()).slice(0,200)); }
    if(!ok) continue; }
  man[norm(say)]=rel; }
fs.writeFileSync(path.join(root,`audio/manifest-${lang}.json`),JSON.stringify(man,null,1)); console.log("Fertig inkl. Laute:",Object.keys(man).length,"Einträge");
