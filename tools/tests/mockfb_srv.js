// Mini-Datenbank als Ersatz für Firebase im Test
const http=require('http'); const db={}; let users={}, uidN=0;
http.createServer((q,r)=>{ let b=''; q.on('data',d=>b+=d); q.on('end',()=>{ const o=b?JSON.parse(b):{}; let out=null;
  if(o.op==='get') out=db[o.p]||null; else if(o.op==='set') db[o.p]=o.d; else if(o.op==='merge') db[o.p]=Object.assign(db[o.p]||{},o.d); else if(o.op==='del') delete db[o.p];
  else if(o.op==='list') out=Object.keys(db).filter(k=>k.startsWith(o.p+'/')&&k.slice(o.p.length+1).indexOf('/')<0).map(k=>Object.assign({id:k.slice(o.p.length+1)},db[k]));
  else if(o.op==='signup'){ if(users[o.e]) out={err:'auth/email-already-in-use'}; else { users[o.e]={pw:o.pw,uid:'u'+(++uidN)}; out={uid:users[o.e].uid}; } }
  else if(o.op==='signin'){ const u=users[o.e]; out=u&&u.pw===o.pw?{uid:u.uid}:{err:'auth/invalid-credential'}; }
  else if(o.op==='deluser'){ for(const e in users) if(users[e].uid===o.uid) delete users[e]; }
  else if(o.op==='dump') out=db;
  r.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}); r.end(JSON.stringify(out)); }); }).listen(9100);
