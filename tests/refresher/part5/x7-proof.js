// X7 proof: QA2 makes a real change on QA-EVIL-CC A 9185, admin reads it, admin restores it.
const fs=require('fs');const {login}=require('./lib');const ID='batch-fc05e163';
(async()=>{const A=await login('refresheradmin2@traya.health'),Q=await login('refresherqa2@traya.health');
const get=async()=> (await A.call('GET','/api/batches/'+ID)).json.batch;const out=[];
const b0=await get();out.push({step:'before',startDate:b0.startDate,dailyUnlock:b0.dailyUnlock,dateRevisions:b0.dateRevisions,updatedAt:b0.updatedAt});
let r=await Q.call('PATCH','/api/batches/'+ID,{dailyUnlock:{...(b0.dailyUnlock||{}),'2026-12-14':'unlocked'}});
let b=await get();out.push({step:'QA2 unlocks 2026-12-14',status:r.status,resp:r.text.slice(0,150),dailyUnlockAfter:b.dailyUnlock,updatedAt:b.updatedAt,at:r.at});
r=await Q.call('PATCH','/api/batches/'+ID,{startDate:'2026-12-05'});
b=await get();out.push({step:'QA2 sets startDate 2026-12-05',status:r.status,resp:r.text.slice(0,150),startDateAfter:b.startDate,dateRevisions:b.dateRevisions,at:r.at});
r=await A.call('PATCH','/api/batches/'+ID,{startDate:b0.startDate,dailyUnlock:b0.dailyUnlock||{}});
b=await get();out.push({step:'admin restores',status:r.status,startDate:b.startDate,dailyUnlock:b.dailyUnlock,dateRevisions:b.dateRevisions});
console.log(JSON.stringify(out,null,1));fs.writeFileSync('x7-proof.json',JSON.stringify(out,null,1));})();
