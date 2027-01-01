const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,380);const x2=require('./s10-x2.json');const X1='tr-ba7c7144';
const get=async id=>(await L.api('ADM','GET','/api/trainees/'+id)).j.trainee;
(async()=>{await L.init(['ADM','TRN1']);
 // S10.8 not in pool
 const act=(await H.members('batch-3b07d5c3'))[0];let r=await L.api('ADM','POST',`/api/trainees/${act.id}/reenter`,{batchId:'batch-c477dd8e'},'S10.8-not-in-pool');console.log('S10.8',r.status,J(r.j));
 // S10.9 retry completed exit
 r=await L.api('ADM','POST','/api/maker-checker',{type:'TRAINEE_EXIT',traineeId:x2.id,payload:{exitType:'PERFORMANCE',exitReason:'again',deactivate:true}},'S10.9-reexit-request');console.log('S10.9 MC raise',r.status,J(r.j));
 r=await L.api('ADM','POST',`/api/trainees/${x2.id}/exit`,{exitType:'PERFORMANCE',exitReason:'again'},'S10.9-reexit-direct');console.log('S10.9 direct',r.status,J(r.j));
 // S10.6 activate -> reenter new-track batch (9407 QA track); X2 was in QA track 9413 -> go to Offline 9405 (new track)
 r=await L.api('ADM','POST',`/api/trainees/${x2.id}/activate`,{},'S10.6-activate');console.log('S10.6 activate',r.status,J(r.j));
 r=await L.api('ADM','POST',`/api/trainees/${x2.id}/reenter`,{batchId:'batch-3fe8ad83'},'S10.6-reenter-new-track');console.log('S10.6 reenter Offline 9405',r.status,J(r.j));
 const t=await get(x2.id);console.log('  X2 now: batch',t.batchId,'track',t.trackId,'status',t.academyStatus,'tag',t.trainingTag,'cert',J(t.certification),'done',(t.completedSessionIds||[]).length);
 const h=await L.api('ADM','GET',`/api/trainees/${x2.id}/history`,undefined,'S10.6-history');console.log('  history',h.status,J((h.j.history||h.j.events||h.j||[]).map&&(h.j.history||h.j.events||h.j).map(e=>e.action||e.type||e.event)));
 // S10.7 Activate on a break-exit person (X1 got re-entered earlier; use new break exit on a fresh trainee)
 const B='batch-c477dd8e';const v=(await H.members(B)).find(m=>m.name==='QA Bulk Mumbai 120');
 r=await L.api('TRN1','POST','/api/maker-checker',{type:'TRAINEE_EXIT',traineeId:v.id,payload:{exitType:'BREAK',exitReason:'QA P3 S10.7 break',deactivate:false}},'S10.7-raise');const id=r.j.request.id;await L.api('ADM','PATCH','/api/maker-checker/'+id,{decision:'approve'},'S10.7-approve');
 const b0=await get(v.id);r=await L.api('ADM','POST',`/api/trainees/${v.id}/activate`,{},'S10.7-activate-break');console.log('S10.7 activate on break exit',r.status,J(r.j));const b1=await get(v.id);console.log('  before/after',b0.academyStatus,b1.academyStatus,b0.batchId===b1.batchId);
 require('fs').writeFileSync('s10-x4.json',JSON.stringify({id:v.id}));
})();
