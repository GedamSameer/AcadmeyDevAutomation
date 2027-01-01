const L=require('./lib3');
(async()=>{await L.init(['ADM']);
 for(const p of ['/api/jobs/job-291000b4','/api/bulk-data/jobs/job-291000b4','/api/onboard-jobs/job-291000b4','/api/batches/batch-698e4065/onboard-csv/job-291000b4']){const r=await L.api('ADM','GET',p,undefined,'job');console.log(p,r.status,JSON.stringify(r.j).slice(0,700));}
 const m=await L.api('ADM','GET','/api/trainees?batchId=batch-698e4065&limit=100');console.log((m.j.trainees||[]).length);
})();
