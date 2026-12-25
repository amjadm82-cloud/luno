// Nachtrag 7 (25.12.2026): Safe Area – nichts liegt unter Statusleiste/Notch/Dynamic Island/Kamera-Ausschnitt/Home-Indikator.
// Simuliert die Einsätze wie iOS (env) bzw. Capacitor SystemBars auf Android (--safe-area-inset-*) und prüft je Gerät die Bildschirme
// Start, Elternbereich (auch gescrollt), Paywall, Block-Welt, Myna-Lauf 3D, Buchstaben-Flug, Rennen. Schreibt Screenshots mit eingezeichneter
// System-Leiste (rot halbdurchsichtig) nach /home/claude/work/safearea/ und meldet Knöpfe/Texte, die in die Sperrzonen ragen.
// Start: (Server 8805 + node mockfb_srv.js) node sSafeArea.js
const { chromium } = require('playwright'); const fs=require('fs');
const OUT='/home/claude/work/safearea'; fs.mkdirSync(OUT,{recursive:true});
const MOCK=fs.readFileSync(__dirname+'/mockfb_client.js','utf8');
const G=[ // Name, Breite, Höhe, oben, unten, links, rechts, Insel/Notch-Form
 ['iphone-dynamic-island',393,852,59,34,0,0,'insel'],
 ['iphone-se',375,667,20,0,0,0,''],
 ['iphone-quer',852,393,0,21,59,59,'insel-quer'],
 ['ipad-hoch',820,1180,24,20,0,0,''],
 ['ipad-quer',1180,820,24,20,0,0,''],
 ['android-kamera',412,915,32,24,0,0,'loch'],
 ['android-quer',915,412,0,24,32,0,'loch-quer']];
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}); const R={}, errs=[];
 for(const [name,W,H,t,u,l,r,form] of G.filter(g=>!process.env.GER||process.env.GER.split(',').includes(g[0]))){ const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await ctx.route('**/myna-config.json',x=>x.fulfill({status:200,contentType:'application/json',body:JSON.stringify({firebase:{apiKey:'x'},revenuecat:{ios:'appl_x',android:'goog_x'}})}));
  await ctx.route('**/vendor/firebase.js',x=>x.fulfill({status:200,contentType:'application/javascript',body:MOCK}));
  await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/**', x=>x.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(__dirname+'/three/node_modules/three/build/three.min.js','utf8')}));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|cdnjs)/,x=>x.abort());
  await ctx.addInitScript(([t,u,l,r])=>{ if(location.hash==='#store') window.MYNA_STORE=true; localStorage.setItem('luno.intro','true'); localStorage.setItem('luno.cfg',JSON.stringify({auto:false,name:'Ryan',age:7})); window.LUNO_PEER={host:'127.0.0.1',port:9000,path:'/',secure:false}; window.__SA={t,u,l,r};
   const css=`:root{--safe-area-inset-top:${t}px!important;--safe-area-inset-bottom:${u}px!important;--safe-area-inset-left:${l}px!important;--safe-area-inset-right:${r}px!important}`;
   const add=()=>{ const st=document.createElement('style'); st.textContent=css; (document.head||document.documentElement).appendChild(st); }; if(document.documentElement) add(); else document.addEventListener('readystatechange',add,{once:true}); },[t,u,l,r]);
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.goto('http://127.0.0.1:8805/?lang=de#store'); await p.waitForTimeout(1800);
  const zone=()=>p.evaluate(()=>{ const {t,u,l,r}=window.__SA, W=innerWidth,H=innerHeight, bad=[];
    for(const el of document.querySelectorAll('button,a,input,select,label,h1,h2,h3,b,.pill,[data-buy]')){ const s=getComputedStyle(el); if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0) continue;
      const q=el.getBoundingClientRect(); if(q.width<2||q.height<2||q.bottom<0||q.top>H) continue;
      // ist das Element überhaupt sichtbar (nicht von einem Fenster verdeckt)?
      const cx=Math.min(W-1,Math.max(0,q.left+q.width/2)), cy=Math.min(H-1,Math.max(0,q.top+q.height/2)); const top=document.elementFromPoint(cx,cy); if(top&&top!==el&&!el.contains(top)&&!top.contains(el)&&!top.classList.contains('safe-schild')) continue;
      if(q.top<t-0.5||q.bottom>H-u+0.5||q.left<l-0.5||q.right>W-r+0.5) bad.push((el.id||el.className||el.tagName).toString().slice(0,30)+' '+(el.innerText||'').trim().slice(0,20)+' @'+Math.round(q.top)+'/'+Math.round(q.left)); }
    return bad.slice(0,8); });
  const shot=async(n)=>{ await p.evaluate(([t,u,l,r,form])=>{ document.querySelectorAll('.fake-sys').forEach(e=>e.remove()); const mk=(css,txt)=>{ const d=document.createElement('div'); d.className='fake-sys'; d.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;background:rgba(255,0,60,.45);color:#fff;font:700 12px sans-serif;display:flex;align-items:center;justify-content:space-between;padding:0 18px;box-sizing:border-box;'+css; d.textContent=txt||''; document.body.appendChild(d); return d; };
     if(t) mk(`left:0;right:0;top:0;height:${t}px`,'9:41                                ▮▮ ⌔ ▭');
     if(u) mk(`left:0;right:0;bottom:0;height:${u}px`); if(l) mk(`left:0;top:0;bottom:0;width:${l}px;padding:0`); if(r) mk(`right:0;top:0;bottom:0;width:${r}px;padding:0`);
     if(form==='insel') mk(`left:50%;top:11px;width:124px;height:36px;margin-left:-62px;border-radius:20px;background:#000;padding:0`);
     if(form==='insel-quer') mk(`left:11px;top:50%;width:36px;height:124px;margin-top:-62px;border-radius:20px;background:#000;padding:0`);
     if(form==='loch') mk(`left:50%;top:8px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#000;padding:0`);
     if(form==='loch-quer') mk(`left:8px;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#000;padding:0`); },[t,u,l,r,form]);
   await p.screenshot({path:`${OUT}/${name}-${n}.jpg`,type:'jpeg',quality:70}); await p.evaluate(()=>document.querySelectorAll('.fake-sys').forEach(e=>e.remove())); };
  const res=R[name]={};
  const schritt=async(n,fn)=>{ if(process.env.NUR&&!n.includes(process.env.NUR)) return; try{ await fn(); await p.waitForTimeout(900); res[n]=await zone(); await shot(n); }catch(e){ res[n]='FEHLER '+e.message.slice(0,80); } };
  const zu=()=>p.evaluate(()=>{ document.querySelectorAll('.myna-ov,.mf-ov,.pk-ov,.pf-ov').forEach(o=>o.remove()); document.querySelectorAll('dialog[open]').forEach(d=>d.close()); });
  await schritt('1-start',async()=>{});
  await schritt('2-eltern',async()=>{ await p.evaluate(()=>MynaFamily.parentsArea()); await p.waitForSelector('.myna-ov',{timeout:8000}); });
  // gescrollt: Inhalt darf hinter dem undurchsichtigen Streifen verschwinden – nur Bildnachweis, keine Zonenprüfung
  if(!process.env.NUR) try{ await p.evaluate(()=>{ const o=[...document.querySelectorAll('.myna-ov')].pop(); o.scrollTop=420; }); await p.waitForTimeout(600); res['3-eltern-gescrollt']=await p.evaluate(()=>{ const s=document.getElementById('safe-o'), c=getComputedStyle(s); return c.backgroundColor+' h='+c.height+' z='+c.zIndex; }); await shot('3-eltern-gescrollt'); }catch(e){ res['3-eltern-gescrollt']='FEHLER '+e.message.slice(0,60); }
  await zu();
  await schritt('4-paywall',async()=>{ await p.evaluate(()=>MynaFamily.paywall()); await p.waitForSelector('.myna-tier',{timeout:8000}); });
  await zu(); await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  await schritt('5-blockwelt',async()=>{ await p.click('#btn-games'); await p.click('.game[data-game="ryan"]'); await p.waitForSelector('.rg-pick button[data-m="7"]',{timeout:40000});
    await p.evaluate(()=>document.querySelector('.rg-pick button[data-m="7"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForFunction(()=>window.__rg&&window.__rg.phase==='day',null,{timeout:25000});
    await p.evaluate(()=>{ document.querySelectorAll('.mf-ov,.ws-ov').forEach(e=>e.remove()); }); await p.waitForTimeout(6500); });
  await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  await schritt('6-myna-lauf-3d',async()=>{ await p.click('#btn-games'); await p.click('.game[data-game="mynalauf"]'); await p.waitForTimeout(4000); await p.evaluate(()=>{ document.querySelectorAll('.mf-ov,.pf-ov').forEach(e=>e.remove()); }); });
  await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  await schritt('7-buchstaben-flug',async()=>{ await p.click('#btn-games'); await p.click('.game[data-game="flug"]'); await p.waitForTimeout(3000); });
  await p.goto('http://127.0.0.1:8805/?lang=de'); await p.waitForTimeout(1500);
  await schritt('8-rennen',async()=>{ await p.click('#btn-games'); await p.click('.game[data-game="rennen"]'); await p.waitForTimeout(3500); });
  await ctx.close(); }
 fs.writeFileSync(OUT+'/ergebnis.json',JSON.stringify(R,null,1));
 for(const g in R){ const z=Object.entries(R[g]).map(([k,v])=>k+':'+(Array.isArray(v)?(v.length?'✗ '+v.join(' | '):'ok'):v)); console.log(g.padEnd(24),z.join('  ')); }
 console.log('Fehler:',errs.slice(0,10)); await b.close(); })();
