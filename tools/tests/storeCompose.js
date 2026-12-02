// Store-Screenshots zusammensetzen (Bildunterschrift + Rahmen in Logo-Farben): node storeCompose.js
// Rohbilder aus storeShots.js (/home/claude/work/raw2) → store/screenshots/<gerät>/<sprache>/0N.jpg, Kaufseite → store/screens/paywall-<gerät>-<sprache>.png
const { chromium } = require('playwright'); const fs=require('fs'); const { execSync }=require('child_process');
const R='/home/claude/luno', RAW='/home/claude/work/raw2';
const T={iphone69:[2868,1320,'ios-6.9in'],iphone65:[2778,1284,'ios-6.5in'],ipad13:[2752,2064,'ipad-13in'],aphone:[1920,1080,'android-phone'],atab7:[1920,1200,'android-tablet-7in'],atab10:[2560,1600,'android-tablet-10in']};
const CAP={de:['Wörter sprechen in der Block-Welt','Länder und Flaggen entdecken','Buchstaben finden','Richtig gesagt – ein Wunsch ist frei!','Elternbereich: 2 Kinder, ohne Werbung'],
           en:['Speak words in the Block World','Discover countries and flags','Find the letters','Say it right – make a wish!','Parent area: 2 kids, no ads']};
const du=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64'); const FONT=du(R+'/vendor/fonts/nunito-latin-900-normal.woff2','font/woff2'); const ICON=fs.readFileSync(R+'/logo/mynalingua-icon.svg','utf8');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); fs.mkdirSync(R+'/store/screens',{recursive:true});
 for(const k in T){ const [W,H,dir]=T[k]; for(const l of ['de','en']){ const od=`${R}/store/screenshots/${dir}/${l}`; fs.mkdirSync(od,{recursive:true});
  for(let i=1;i<=5;i++){ const f=`${RAW}/${k}_${l}_${i}.png`; if(!fs.existsSync(f)){ console.log('fehlt',f); continue; }
   const cap=Math.round(H*0.15), pad=Math.round(H*0.035), ic=Math.round(cap*0.62), txt=CAP[l][i-1], fz=Math.round(Math.min(cap*0.46,(W*0.86-ic)/(txt.length*0.56)));
   await p.setViewportSize({width:W,height:H});
   await p.setContent(`<html><head><style>@font-face{font-family:N;src:url(${FONT})}body{margin:0}</style></head><body><div style="width:${W}px;height:${H}px;background:linear-gradient(160deg,#2bb0cf,#219EBC 45%,#16789a);display:flex;flex-direction:column;align-items:center;overflow:hidden">
    <div style="height:${cap}px;display:flex;align-items:center;gap:${Math.round(cap*0.22)}px;font:900 ${fz}px N,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 4px 0 #0003">
     <div style="width:${ic}px;height:${ic}px;border-radius:${Math.round(ic*0.24)}px;overflow:hidden;box-shadow:0 4px 12px #0003">${ICON.replace('<svg ',`<svg width="${ic}" height="${ic}" `)}</div>${CAP[l][i-1]}</div>
    <img src="${du(f,'image/png')}" style="max-width:${W-2*pad}px;max-height:${H-cap-pad}px;border-radius:${Math.round(H*0.03)}px;box-shadow:0 10px 40px #0006;border:${Math.round(H*0.006)}px solid #FFF7E8"></div></body></html>`);
   await p.waitForTimeout(150); const png='/tmp/sc.png'; await p.screenshot({path:png}); execSync(`convert ${png} -quality 92 ${od}/0${i}.jpg`); }
  const pw=`${RAW}/${k}_${l}_paywall.png`; if(fs.existsSync(pw)) fs.copyFileSync(pw,`${R}/store/screens/paywall-${dir}-${l}.png`);
  console.log('✓',dir,l); } }
 await b.close(); })();
