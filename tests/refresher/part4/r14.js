const B='https://traya-academy.dev.hav-g.in';const {Session}=require('./lib');
const jar={};const ck=r=>{for(const c of r.headers.getSetCookie()){const [kv]=c.split(';');const i=kv.indexOf('=');jar[kv.slice(0,i)]=kv.slice(i+1);}};
const hd=()=>({'content-type':'application/json',cookie:Object.entries(jar).map(([k,v])=>k+'='+v).join('; ')});
const post=async(p,b)=>{const r=await fetch(B+p,{method:'POST',headers:hd(),body:JSON.stringify(b)});ck(r);return {s:r.status,j:await r.json().catch(()=>({}))};};
(async()=>{
 let a=await post('/api/v2/auth/login',{email:'shubham@traya.health',password:'Password'});
 let o=await post('/api/v2/auth/verify-otp',{loginTxnToken:a.j.loginTxnToken,otp:a.j.devOtp});
 console.log('otp',o.s,JSON.stringify(o.j).slice(0,500));
 const txn=o.j.loginTxnToken||a.j.loginTxnToken;
 for(const t of ['mool','traya']){const s=await post('/api/v2/auth/select-tenant',{loginTxnToken:txn,tenant:t});console.log('select',t,s.s,JSON.stringify(s.j).slice(0,300));
  if(s.s===200){const S=new Session('mool',{...jar});
   const me=await S.call('GET','/api/auth/me');console.log(' me',me.status,me.text.slice(0,250));
   for(const p of ['/api/refreshers/trainings','/api/refreshers/cohorts']){const r=await S.call('GET',p);console.log(' ',p,r.status,r.text.slice(0,200));}}}
})();
