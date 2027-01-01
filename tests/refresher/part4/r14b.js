const B='https://traya-academy.dev.hav-g.in';const {Session}=require('./lib');
const jar={};const ck=r=>{for(const c of r.headers.getSetCookie()){const [kv]=c.split(';');const i=kv.indexOf('=');jar[kv.slice(0,i)]=kv.slice(i+1);}};
const hd=()=>({'content-type':'application/json',cookie:Object.entries(jar).map(([k,v])=>k+'='+v).join('; ')});
const post=async(p,b)=>{const r=await fetch(B+p,{method:'POST',headers:hd(),body:JSON.stringify(b)});ck(r);return {s:r.status,j:await r.json().catch(()=>({}))};};
(async()=>{
 let a=await post('/api/v2/auth/login',{email:'shubham@traya.health',password:'Password'});
 let o=await post('/api/v2/auth/verify-otp',{loginTxnToken:a.j.loginTxnToken,otp:a.j.devOtp});
 const s=await post('/api/v2/auth/select-tenant',{loginTxnToken:o.j.loginTxnToken,tenant:'mool'});console.log('select mool',s.s);
 const S=new Session('m',{...jar});
 for(const role of ['academy_admin','trainer']){
  const r=await S.call('POST','/api/auth/active-role',{role});console.log('role',role,r.status,r.text.slice(0,120));
  for(const p of ['/api/refreshers/trainings','/api/refreshers/cohorts','/api/refreshers/cohorts/preview']){const x=await S.call(p.includes('preview')?'POST':'GET',p,p.includes('preview')?{roleIds:[],levels:[],houses:[],locations:[],flags:{},includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[]}:undefined);console.log('  ',p,x.status,x.text.slice(0,260));}
 }
 const tr=await S.call('GET','/api/refreshers/trainings',undefined,{'x-tenant-id':'mool'});
})();
