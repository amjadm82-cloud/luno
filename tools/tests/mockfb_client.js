(function(){ const api=o=>fetch('http://127.0.0.1:9100',{method:'POST',body:JSON.stringify(o)}).then(r=>r.json()); let user=null, cbs=[];
 const set=u=>{ user=u; localStorage.setItem('mockUser',JSON.stringify(u)); cbs.forEach(c=>c(u)); };
 window.MynaFB={ init(){ try{ user=JSON.parse(localStorage.getItem('mockUser')); }catch(e){} }, onUser(cb){ cbs.push(cb); setTimeout(()=>cb(user),10); }, uid(){ return user&&user.uid; },
  get:p=>api({op:'get',p}), set:(p,d)=>api({op:'set',p,d}), merge:(p,d)=>api({op:'merge',p,d}), del:p=>api({op:'del',p}), list:p=>api({op:'list',p}),
  async anon(){ if(!user) set({uid:'anon'+Math.random().toString(36).slice(2,8),isAnonymous:true}); },
  async signUp(e,pw){ const r=await api({op:'signup',e,pw}); if(r.err) throw {code:r.err}; set({uid:r.uid,email:e,isAnonymous:false}); },
  async signIn(e,pw){ const r=await api({op:'signin',e,pw}); if(r.err) throw {code:r.err}; set({uid:r.uid,email:e,isAnonymous:false}); },
  async reset(){}, async signOut(){ set(null); }, async deleteUser(){ await api({op:'deluser',uid:user.uid}); set(null); }, async signInWithCredential(){ throw {code:'n/a'}; } }; })();
