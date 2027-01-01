const fs=require('fs');const {login}=require('../lib');(async()=>{const A=await login('refresheradmin2@traya.health');
const g=(await A.call('GET','/api/batches/batch-322f9daf')).json.batch;console.log(Object.keys(g).join(','));console.log(JSON.stringify(g.qaAssignments).slice(0,300));
const r=await A.call('GET','/api/batches/batch-322f9daf/recert-eligibility');console.log(r.status,r.text.slice(0,300));})();
