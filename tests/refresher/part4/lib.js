// Part 5 (Security) API client: logs in through the v2 API (dev returns devOtp), keeps cookies.
const fs=require('fs'),path=require('path');
const B='https://traya-academy.dev.hav-g.in';
const CACHE=path.join(__dirname,'.sessions.json');
const cache=fs.existsSync(CACHE)?JSON.parse(fs.readFileSync(CACHE,'utf8')):{};
const save=()=>fs.writeFileSync(CACHE,JSON.stringify(cache,null,1));
function jarFrom(res,jar={}){for(const c of res.headers.getSetCookie()){const [kv]=c.split(';');const i=kv.indexOf('=');jar[kv.slice(0,i)]=kv.slice(i+1);}return jar;}
const cookieHdr=jar=>Object.entries(jar).map(([k,v])=>`${k}=${v}`).join('; ');
async function post(p,body,jar){const r=await fetch(B+p,{method:'POST',headers:{'content-type':'application/json',...(jar?{cookie:cookieHdr(jar)}:{})},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));return {r,j};}
async function login(email,password='password',tenant='traya',{fresh=false}={}){
  if(!fresh&&cache[email]){const s=new Session(email,cache[email]);const me=await s.call('GET','/api/auth/me');if(me.status===200)return s;}
  let jar={};
  let {r,j}=await post('/api/v2/auth/login',{email,password});jarFrom(r,jar);
  if(r.status!==200)throw new Error(`login ${email}: ${r.status} ${JSON.stringify(j)}`);
  if(j.otpRequired){({r,j}=await post('/api/v2/auth/verify-otp',{loginTxnToken:j.loginTxnToken,otp:j.devOtp},jar));jarFrom(r,jar);
    if(r.status!==200)throw new Error(`otp ${email}: ${r.status} ${JSON.stringify(j)}`);}
  const txn=j.loginTxnToken; const tenants=j.tenants;
  if(!Object.keys(jar).some(k=>/token|session/.test(k))||tenants){({r,j}=await post('/api/v2/auth/select-tenant',{loginTxnToken:txn,tenant},jar));jarFrom(r,jar);
    if(r.status!==200)throw new Error(`tenant ${email}: ${r.status} ${JSON.stringify(j).slice(0,300)}`);}
  cache[email]=jar;save();return new Session(email,jar);
}
class Session{constructor(email,jar){this.email=email;this.jar=jar;}
  async call(method,p,body,headers={}){const t0=Date.now();
    const r=await fetch(B+p,{method,redirect:'manual',headers:{'x-tenant-id':'traya',...(body!==undefined?{'content-type':'application/json'}:{}),...(this.jar?{cookie:cookieHdr(this.jar)}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)});
    const text=await r.text();let json=null;try{json=JSON.parse(text)}catch{}
    return {method,path:p,status:r.status,json,text:text.slice(0,4000),location:r.headers.get('location'),ms:Date.now()-t0,at:new Date().toISOString()};}
}
const anon=new Session('(logged out)',null);
module.exports={login,anon,B,Session};
