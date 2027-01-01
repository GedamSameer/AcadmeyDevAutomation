const L=require('./lib3');const ids=require('./ids.json');(async()=>{await L.init(['ADM']);
 const b=await L.H.batch(ids[9407]);const r=await L.api('ADM','PATCH','/api/batches/'+ids[9407],{type:'refresher'},'S4.1-set-type-refresher');console.log(r.status,r.j&&r.j.batch&&r.j.batch.type);})();
