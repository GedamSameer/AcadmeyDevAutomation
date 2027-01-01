const L=require('./lib3');(async()=>{await L.init(['ADM']);
 const B='batch-698e4065';
 const r=await L.api('ADM','PATCH','/api/batches/'+B,{startDate:'2026-12-11'},'S1.9-backdate-start');console.log(r.status,(r.j&&r.j.batch&&r.j.batch.startDate)||r.text.slice(0,200));
})();
