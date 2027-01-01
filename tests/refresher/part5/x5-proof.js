// X5 proof: QA2 / ONB PUT a real change on QA fixture trainee tr-b582ccea; admin reads back; admin restores.
const fs=require('fs');const {login}=require('./lib');const ID='tr-b582ccea';
(async()=>{const A=await login('refresheradmin2@traya.health');const out=[];
const get=async()=> (await A.call('GET','/api/trainees/'+ID)).json.trainee;
const t0=await get();fs.writeFileSync('x5-trainee-before.json',JSON.stringify(t0,null,1));
out.push({step:'before',name:t0.name,spokenTest:t0.spokenTest??null,completedSessions:(t0.completedSessionIds||[]).length});
for(const [role,email] of [['QA2','refresherqa2@traya.health'],['ONB','refresheronboarding@traya.health']]){
  const s=await login(email);
  const change=t0.spokenTest?{...t0,spokenTest:null}:{...t0,name:t0.name+' QA-SEC-'+role};
  const r=await s.call('PUT','/api/trainees/'+ID,change);const t1=await get();
  const persisted=t0.spokenTest? (t1.spokenTest==null) : (t1.name!==t0.name);
  out.push({step:`${role} PUT ${t0.spokenTest?'spokenTest:null (spoken-test reset)':'name change'}`,status:r.status,resp:r.text.slice(0,120),at:r.at,nameAfter:t1.name,spokenAfter:t1.spokenTest??null,persisted});
  if(persisted){const rr=await A.call('PUT','/api/trainees/'+ID,t0);const t2=await get();out.push({step:'admin restores',status:rr.status,name:t2.name,spokenTest:t2.spokenTest??null});}
}
console.log(JSON.stringify(out,null,1));fs.writeFileSync('x5-proof.json',JSON.stringify(out,null,1));})();
