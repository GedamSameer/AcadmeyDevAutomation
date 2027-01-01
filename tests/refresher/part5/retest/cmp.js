const {login}=require('../lib');(async()=>{const A=await login('refresheradmin2@traya.health');
const a=(await A.call('GET','/api/batches/batch-a02a398c')).json.batch,b=(await A.call('GET','/api/batches/batch-322f9daf')).json.batch;
const strip=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!['qaAssignment','qaAssignments','members'].includes(k)));
console.log(Object.keys(a).filter(k=>!(k in b)).join(','),'|ONLY NEW:',Object.keys(b).filter(k=>!(k in a)).join(','));
console.log(JSON.stringify(a.qaAssignments?.buddy_up?.assignedQas),a.type,a.trainer,a.status,JSON.stringify(a.qaEvaluators||a.evaluators||null));
const r=await A.call('GET','/api/trainees?batchId=batch-322f9daf');console.log(JSON.stringify(r.json.trainees[0]).slice(0,700));
const r2=await A.call('GET','/api/trainees?batchId=batch-a02a398c');console.log(JSON.stringify(r2.json.trainees[0]).slice(0,700));})();
