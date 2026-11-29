const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
const T={ios:[2868,1320,'iphone','ios-6.9in'],ipad:[2752,2064,'ipad','ipad-13in'],aphone:[1920,1080,'aphone','android-phone'],atab:[2560,1600,'atab','android-tablet']};
const CAP={de:["Myna spricht alles nach","Buchstaben finden","Wörter sprechen","Bauen, fahren, gesund essen","Zusammen spielen"],en:["Myna repeats everything","Find letters","Speak words","Build, drive, eat healthy","Play together"]};
const du=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64'); const FONT=du('/home/claude/luno/vendor/fonts/nunito-latin-900-normal.woff2','font/woff2');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage();
 for(const k in T){ const [W,H,raw,dir]=T[k]; for(const l of ['de','en']){ const od=`/home/claude/luno/store/screenshots/${dir}/${l}`; fs.mkdirSync(od,{recursive:true});
  for(let i=1;i<=5;i++){ const img=du('/home/claude/work/raw/'+raw+'_'+l+'_'+i+'.png','image/png'); const cap=Math.round(H*0.15), pad=Math.round(H*0.035);
   await p.setViewportSize({width:W,height:H});
   await p.setContent(`<html><head><style>@font-face{font-family:N;src:url(${FONT})}body{margin:0}</style></head><body><div style="width:${W}px;height:${H}px;background:radial-gradient(circle at 30% 0%,#5b4fd6,#2a2373 55%,#141a3d);display:flex;flex-direction:column;align-items:center;overflow:hidden">
    <div style="height:${cap}px;display:flex;align-items:center;font:900 ${Math.round(cap*0.5)}px N,sans-serif;color:#fff8ea;text-shadow:0 4px 0 #0004">${CAP[l][i-1]}</div>
    <img src="${img}" style="max-width:${W-2*pad}px;max-height:${H-cap-pad}px;border-radius:${Math.round(H*0.03)}px;box-shadow:0 10px 40px #0008;border:${Math.round(H*0.006)}px solid #fff8ea"></div></body></html>`);
   await p.waitForTimeout(150); await p.screenshot({path:`${od}/0${i}.png`}); } } }
 // Feature-Grafik Google Play 1024×500
 for(const l of ['de','en']){ await p.setViewportSize({width:1024,height:500}); await p.setContent(`<html><head><style>@font-face{font-family:N;src:url(${FONT})}body{margin:0}</style></head><body>
  <div style="width:1024px;height:500px;background:radial-gradient(circle at 75% 40%,#5b4fd6,#2a2373 55%,#141a3d);position:relative;overflow:hidden">
  <img src="${du('/home/claude/luno/app/assets/icon-foreground.png','image/png')}" style="position:absolute;right:30px;top:-10px;height:520px">
  <div style="position:absolute;left:60px;top:150px;color:#fff8ea;font-family:N,sans-serif"><div style="font-size:84px;font-weight:900">MynaLingua</div><div style="font-size:38px;font-weight:900;color:#5ee6c4">${l==='de'?'Lernspiele: Lesen &amp; Sprechen':'Learning games: read &amp; speak'}</div></div></div></body></html>`);
  await p.waitForTimeout(150); await p.screenshot({path:`/home/claude/luno/store/feature-graphic-${l}.png`}); }
 await b.close(); })();
