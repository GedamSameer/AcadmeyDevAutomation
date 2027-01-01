const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,420);const {B}=require('./s11.json');
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const trs=await H.members(B);const q3=await H.crmId('ADM','refresherqa2@traya.health');const qa={id:q3.id,name:'Refresher QA2',email:q3.email};
 const a=await H.assign(B,'certificate',qa,trs,'2026-12-18',0,['06:00 PM','06:30 PM','07:00 PM','07:30 PM']);
 const cur=await H.batch(B);const qas={...(cur.qaAssignments||{}),certificate:a};
 let r=await L.api('TRN1','PATCH','/api/batches/'+B,{traineeIds:trs.map(t=>t.id),qaAssignments:qas},'qa-patch');console.log(r.status,J(r.j));
 r=await L.api('TRN1','PATCH','/api/batches/'+B,{qaAssignments:qas},'qa-patch2');console.log(r.status,J(r.j));
 const s=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots},'sync');console.log(s.status,J(s.j));
})();
