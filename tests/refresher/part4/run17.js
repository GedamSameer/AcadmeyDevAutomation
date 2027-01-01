const {login,call,rec,fx,saveFx,res}=require('./h');
const B='https://traya-academy.dev.hav-g.in';
(async()=>{
 const A2=await login('refresheradmin2@traya.health');
 for(const [k,s] of [['ADM1',await login('refresheradmin1@traya.health')],['ADM2',A2]]){}
 // select-tenant mool with admin credentials
 const lg=await (await fetch(B+'/api/v2/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'refresheradmin2@traya.health',password:'password'})})).json();
 const vo=await (await fetch(B+'/api/v2/auth/verify-otp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({loginTxnToken:lg.loginTxnToken,otp:lg.devOtp})}));const vj=await vo.json();
 const sel=await fetch(B+'/api/v2/auth/select-tenant',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({loginTxnToken:vj.loginTxnToken||lg.loginTxnToken,tenant:'mool'})});const sj=await sel.text();
 console.log('tenants offered',JSON.stringify(vj.tenants),'select mool',sel.status,sj.slice(0,200));
 // header-based cross tenant
 const hdr={};const r1=await A2.call('GET','/api/refreshers/trainings',undefined,{'x-tenant-id':'mool'});const r2=await A2.call('GET','/api/refreshers/cohorts',undefined,{'x-tenant-id':'mool'});const r3=await A2.call('POST','/api/refreshers/cohorts',{name:'QA-P4 mool',roleIds:['x']},{'x-tenant-id':'mool'});
 console.log('x-tenant mool',r1.status,r1.text.slice(0,200),'|',r2.status,r2.text.slice(0,120),'|',r3.status,r3.text.slice(0,120));
 fx.r14={tenants:vj.tenants,sel:sel.status+' '+sj.slice(0,150),hdr:[r1.status,r1.text.slice(0,120),r2.status,r3.status]};saveFx();
})();
