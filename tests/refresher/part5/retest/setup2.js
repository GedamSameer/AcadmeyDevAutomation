const fs=require('fs');const {login}=require('../lib');
(async()=>{
 const B='batch-322f9daf';
 const T1=await login('refreshertrainer1@traya.health'),A=await login('refresheradmin2@traya.health');
 const Q={};for(const [k,e] of [['QA2','refresherqa2'],['QA3','refresherqa3'],['QA4','refresherqa4']]){
  try{const s=await login(e+'@traya.health');const me=(await s.call('GET','/api/auth/me')).json?.user;Q[k]={id:me.id,name:me.name,email:me.email,role:me.role,roles:me.roles};}catch(x){Q[k]={error:x.message}}}
 console.log(JSON.stringify(Q,null,1));
 let r=await A.call('GET','/api/batches/'+B);console.log('batch',r.status,JSON.stringify(r.json?.batch).slice(0,900));
 r=await A.call('GET','/api/trainees?batchId='+B);console.log('trainees',r.status,(r.json?.trainees||[]).map(t=>t.id+' '+t.name));
 fs.writeFileSync('qas.json',JSON.stringify(Q,null,1));
})();
