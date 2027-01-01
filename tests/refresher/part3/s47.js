const L=require('./lib3');const {H}=L;const ids=require('./ids.json');(async()=>{await L.init(['ADM','QA2']);
 const old=await H.members(ids[9401]);console.log('9401 members now',old.length,old.map(t=>t.name).join(','));
 const b=await H.batch(ids[9401]);for(const [k,a] of Object.entries(b.qaAssignments||{}))console.log('9401',k,'slots',a.slots.length,[...new Set(a.slots.map(s=>s.traineeName))].join(','));
 const nw=await H.members(ids[9407]);for(const t of nw)console.log(t.name,t.trainingTag,'cert:',t.certification&&t.certification.status,'certifiedAt',t.certifiedAt,'done',(t.completedSessionIds||[]).length,'prev',(t.previousBatches||[]).map(p=>p.batchName+'/'+p.status).join(';'));
})();
