const L=require('./lib3');
(async()=>{await L.init(['ADM','TRN1']);
 const j=await L.api('ADM','GET','/api/onboarding/jobs/job-291000b4',undefined,'S1.3-job');const x=j.j.job||j.j;console.log(j.status,x.status,JSON.stringify(x.summary),Object.keys(x));
 const bs=(await L.api('ADM','GET','/api/batches')).j;const b=bs.find(x=>x.id==='batch-698e4065');console.log(Object.keys(b).join(','));
 // look at start preview endpoints
 for(const p of ['/api/batches/batch-698e4065/start-preview','/api/batches/batch-698e4065/start/preview','/api/batches/batch-698e4065/members','/api/batches/batch-698e4065/start-summary']){const r=await L.api('TRN1','GET',p,undefined,'probe');console.log(p,r.status,JSON.stringify(r.j).slice(0,400));}
})();
