const L=require('./lib3');const {H}=L;const X1='tr-ba7c7144';const B10='batch-0de53d05';const mc=require('./s10-mc.json');
const show=(l,r)=>console.log(l,r.status,JSON.stringify(r.j!==null?r.j:r.text).slice(0,420));
(async()=>{await L.init(['ADM','ADM1','TRN1']);
 // self-approval check: requester TRN1 (also academy_admin) tries to approve own request
 let r=await L.api('TRN1','PATCH','/api/maker-checker/'+mc.id,{decision:'approve'},'S10.3-self-approve');show('S10.3 requester approves own',r);
 r=await L.api('ADM','PATCH','/api/maker-checker/'+mc.id,{decision:'approve'},'S10.3-ADM2-approve');show('S10.3 ADM2 approve',r);
 const t=(await L.api('ADM','GET','/api/trainees/'+X1)).j.trainee;console.log('  trainee after: academyStatus',t.academyStatus,'status',t.status,'exitedAt',t.exitedAt,'exitType',t.exitType,'exitReason',t.exitReason,'isFrozen',t.isFrozen);
 const ex=await L.api('ADM','GET','/api/trainees?batchId='+B10+'&limit=50&exited=true',undefined,'S10.3-exited-list');console.log('  batch exited list',ex.status,(ex.j.trainees||[]).filter(x=>x.id===X1).length);
 const mem=await L.api('ADM','GET','/api/batches/'+B10+'/members',undefined,'S10.3-members');const mm=(mem.j.members||[]).find(x=>x.id===X1);console.log('  batch members row: exitedAt',mm&&mm.exitedAt,'exitReason',mm&&mm.exitReason);
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'S10.3-pool')).j;const p=pool.find(x=>x.traineeId===X1);console.log('  in pool',!!p,JSON.stringify(p).slice(0,400));
})();
