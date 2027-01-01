const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM']);const ms=await H.members('batch-c477dd8e');
 for(const t of ms)console.log(t.name.padEnd(30),t.trainingTag,'| prev:',(t.previousBatches||[]).map(p=>p.batchName.replace('Traya Bangalore Online / Probeg ','')+'/'+p.status).join(';'),'| refresherCount',t.refresherCount);})();
