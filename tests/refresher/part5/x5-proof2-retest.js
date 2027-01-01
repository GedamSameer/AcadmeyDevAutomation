const fs=require('fs');const {login}=require('./lib');const ID='tr-b582ccea';
(async()=>{const A=await login('refresheradmin2@traya.health'),Q=await login('refresherqa2@traya.health'),O=await login('refresheronboarding@traya.health');const out=[];
const get=async()=> (await A.call('GET','/api/trainees/'+ID)).json.trainee;const t0=await get();
const probe={score:0,passed:false,note:'QA-SEC PART5 probe: ignore',at:new Date().toISOString()};
const tries=[
 ['ADM (control)',A,{...t0,name:t0.name+' QA-SEC-ADM'},t=>t.name!==t0.name],
 ['ADM (control)',A,{...t0,viewedResourceIds:[...(t0.viewedResourceIds||[]),'qa-sec-probe']},t=>(t.viewedResourceIds||[]).includes('qa-sec-probe')],
 ['QA2',Q,{...t0,viewedResourceIds:[...(t0.viewedResourceIds||[]),'qa-sec-probe']},t=>(t.viewedResourceIds||[]).includes('qa-sec-probe')],
 ['QA2',Q,{...t0,spokenTest:probe},t=>!!t.spokenTest],
 ['ONB',O,{...t0,spokenTest:probe},t=>!!t.spokenTest],
 ['ONB',O,{...t0,completedSessionIds:[...(t0.completedSessionIds||[]),'imp-offline-male-s1']},t=>(t.completedSessionIds||[]).includes('imp-offline-male-s1')],
];
for(const [role,s,body,changed] of tries){const r=await s.call('PUT','/api/trainees/'+ID,body);const t1=await get();const p=changed(t1);
 out.push({role,field:Object.keys(body).find(k=>JSON.stringify(body[k])!==JSON.stringify(t0[k])),status:r.status,resp:r.text.slice(0,100),persisted:p,at:r.at});
 if(p){const rr=await A.call('PUT','/api/trainees/'+ID,t0);const t2=await get();out.push({role:'ADM restore',status:rr.status,restored:JSON.stringify({n:t2.name,v:t2.viewedResourceIds,s:t2.spokenTest??null,c:t2.completedSessionIds})===JSON.stringify({n:t0.name,v:t0.viewedResourceIds,s:t0.spokenTest??null,c:t0.completedSessionIds})});}}
console.log(JSON.stringify(out,null,1));fs.writeFileSync('retest/x5-proof2-retest.json',JSON.stringify(out,null,1));})();
