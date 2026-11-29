module.exports=async H=>{ const {p1,p2}=H; await p1.waitForTimeout(3000);
 const a=await p1.evaluate(()=>({mine:Figur.load().fig,other:window.__rg.otherFig&&window.__rg.otherFig.fig}));
 const b=await p2.evaluate(()=>({mine:Figur.load().fig,other:window.__rg.otherFig&&window.__rg.otherFig.fig}));
 console.log(JSON.stringify({p1:a,p2:b})); };
