const L=require('./lib3');(async()=>{await L.init(['ADM','QA1']);
 const B='batch-b389ca8f';const b=(await L.api('ADM','GET','/api/batches/'+B,undefined,'S1.9-verify')).j.batch;
 for(const [k,a] of Object.entries(b.qaAssignments||{}))console.log(k,'qas',a.assignedQas.map(x=>x.email).join(','),'slots',a.slots.length,'first',JSON.stringify(a.slots[0]).slice(0,400),'date',a.targetDate);
 const m=await L.api('QA1','GET','/api/meetings?mine=true',undefined,'S1.9-meetings');const ms=(m.j.meetings||[]).filter(x=>(x.batchId||'')===B);console.log('QA1 meetings in batch',ms.length,JSON.stringify(ms[0]).slice(0,700));
})();
