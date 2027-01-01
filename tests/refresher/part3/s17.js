const L=require('./lib3');(async()=>{await L.init(['ADM','TRN1']);
 const r=await L.api('ADM','GET','/api/batches/batch-698e4065',undefined,'S1.7-reload');const b=r.j.batch;
 console.log('unlocked after reload:',Object.keys(b.unlockedSessions).map(k=>k.replace('cms-mxfniss1-t5n6m-','')).join(','),'version',b.version,'status',b.status);
})();
