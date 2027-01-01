const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','TRN1','QA3']);
 const B='batch-0de53d05';const t=(await H.members(B))[0];const b=await H.batch(B);
 const q3=await H.crmId('ADM','refresherqa3@traya.health');const qa={id:q3.id,name:'Refresher QA3',email:q3.email};
 const a={batchId:B,buddyUpDate:'2026-12-16',requiredQaCount:1,assignedQaIds:[qa.id],assignedQas:[qa],moduleType:'recertificate',targetDate:'2026-12-16',callsPerQa:4,recertRound:1,slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:'05:00 PM',assignedAt:new Date().toISOString(),
  slots:[{id:`slot-${B}-recertificate-1`,batchId:B,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:0,startTime:'05:00 PM',endTime:'05:25 PM',durationMinutes:25,cooldownMinutes:5,scheduledDate:'2026-12-16',meetingId:'qa-meet-'+t.id+'-recert1',status:'scheduled',moduleType:'recertificate',recertRound:1}]};
 let r=await L.api('ADM','PUT','/api/batches/'+B,{...b,qaAssignments:{...(b.qaAssignments||{}),recertificate:a}},'S11.1-PUT-recert-before-unlock');console.log('S11.1 PUT',r.status,r.text.slice(0,250));
 r=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots},'S11.1-sync-before-unlock');console.log('S11.1 sync',r.status,r.text.slice(0,250));
})();
