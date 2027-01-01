const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,300);
(async()=>{await L.init(['ADM']);
 const B='batch-0c56db64';const pool=(await L.api('ADM','GET','/api/trainees/pool')).j;
 const p=pool.find(x=>x.name==='QA Bulk Mumbai 116');console.log('pool',J(p));
 const t=(await L.api('ADM','GET','/api/trainees/'+p.traineeId)).j.trainee;console.log('after exit: status',t.academyStatus,'done',(t.completedSessionIds||[]).length,'viewed',(t.viewedResourceIds||[]).length,'keys',Object.keys(t).filter(k=>/exit|report|summary/i.test(k)));
 const ei=await L.api('ADM','GET','/api/trainees/'+p.traineeId+'/exit-info',undefined,'S10.4-exit-info');console.log('exit-info',ei.status,ei.text.slice(0,500));
 const m=(await L.api('ADM','GET','/api/maker-checker?status=approved',undefined,'S10-mc-list')).j;console.log('mc list',m.requests&&m.requests.length);
 // S10.6 re-enter eligible break person into batch 9407 (running) as ADM
 const X1='tr-ba7c7144';const re=await L.api('ADM','POST',`/api/trainees/${X1}/reenter`,{batchId:'batch-3b07d5c3'},'S10.6-reenter-break');console.log('S10.6 reenter break',re.status,re.text.slice(0,400));
})();
