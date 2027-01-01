const L=require('./lib3');const {H}=L;(async()=>{await L.init(['ADM','TRN1','QA2','QA3']);
 const B='batch-698e4065';const trs=await H.members(B);const fail=trs.find(t=>t.certification&&t.certification.status==='failed');console.log('failed trainee',fail.name,fail.id);
 console.log('before unlock: recertification=',JSON.stringify(fail.recertification),'unlock keys',Object.keys((await H.batch(B)).unlockedSessions).filter(k=>/recert/.test(k)));
 const q3=await H.crmId('ADM','refresherqa3@traya.health');const qa={id:q3.id,name:'Refresher QA3',email:q3.email};
 const mk=()=>{const a=H.assign;return a;};
 const build=async()=>{const b=await H.batch(B);const s=[{id:`slot-${B}-recertificate-1`,batchId:B,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:fail.id,traineeName:fail.name,traineeEmail:fail.email,slotIndex:0,startTime:'02:00 PM',endTime:'02:25 PM',durationMinutes:25,cooldownMinutes:5,scheduledDate:'2026-12-17',meetingId:'qa-meet-'+fail.id+'-recert1',status:'scheduled',moduleType:'recertificate',recertRound:1}];
  return {batchId:B,buddyUpDate:'2026-12-17',requiredQaCount:1,assignedQaIds:[qa.id],assignedQas:[qa],moduleType:'recertificate',targetDate:'2026-12-17',callsPerQa:4,slots:s,slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:'02:00 PM',assignedAt:new Date().toISOString(),recertRound:1};};
 let a=await build();const cur=await H.batch(B);
 let r=await L.api('TRN1','PATCH','/api/batches/'+B,{qaAssignments:{...cur.qaAssignments,recertificate:a}},'S11.1-recert-assign-before-unlock');console.log('S11.1 assign before unlock',r.status,r.text.slice(0,200));
 r=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots},'S11.1-sync-before-unlock');console.log('S11.1 sync before unlock',r.status,r.text.slice(0,200));
 // unlock recert day
 const u={...cur.unlockedSessions,'recert-day':{by:'refresheradmin2@traya.health',at:new Date().toISOString()}};
 r=await L.api('ADM','PATCH','/api/batches/'+B,{unlockedSessions:u},'S1.10-unlock-recert-day');console.log('unlock recert day',r.status);
 const cur2=await H.batch(B);r=await L.api('TRN1','PATCH','/api/batches/'+B,{qaAssignments:{...cur2.qaAssignments,recertificate:a}},'S1.10-recert-assign-after-unlock');console.log('assign after unlock',r.status,r.text.slice(0,200));
 r=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots},'S1.10-sync-after-unlock');console.log('sync after unlock',r.status,r.text.slice(0,200));
 const t2=(await H.members(B)).find(t=>t.id===fail.id);console.log('after: recertification',JSON.stringify(t2.recertification).slice(0,400));
})();
