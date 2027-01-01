const L=require('./lib3');
(async()=>{await L.init(['ADM']);
 const r=await L.api('ADM','GET','/api/jobs/job-291000b4',undefined,'job');console.log(r.status,JSON.stringify(r.j).slice(0,900));
 const m=await L.api('ADM','GET','/api/trainees?batchId=batch-698e4065&limit=100');console.log((m.j.trainees||[]).length);
})();
