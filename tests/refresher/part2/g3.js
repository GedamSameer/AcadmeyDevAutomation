const L=require('./lib2');
(async()=>{await L.init();
const B='batch-a02a398c',date='2026-12-16';
let r=await L.api('ADM','GET',`/api/trainees?batchId=${B}`,undefined,'g');const trs=r.j.trainees;
r=await L.api('TRN1','GET','/api/batches/'+B,undefined,'g');const b=r.j.batch;
const qa={id:process.env.QAID,name:'Refresher QA2',email:'refresherqa2@traya.health'};
const times=[['10:00 AM','10:25 AM'],['10:30 AM','10:55 AM'],['11:00 AM','11:25 AM']];
const mk=(mt)=>({batchId:B,buddyUpDate:date,requiredQaCount:1,assignedQaIds:[qa.id],moduleType:mt,targetDate:date,callsPerQa:4,assignedQas:[qa],
 slots:trs.map((t,i)=>({id:`slot-${B}-${mt}-${i+1}`,batchId:B,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:i,startTime:times[i][0],endTime:times[i][1],durationMinutes:25,cooldownMinutes:5,scheduledDate:date,meetingId:'qa-meet-'+t.id+(mt==='certificate'?'-cert':''),status:'scheduled',moduleType:mt})),
 slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:'10:00 AM',assignedAt:new Date().toISOString()});
const bu=mk('buddy_up'),ce=mk('certificate');
r=await L.api('TRN1','PATCH','/api/batches/'+B,{traineeIds:trs.map(t=>t.id),qaAssignment:bu,qaAssignments:{buddy_up:bu,certificate:ce}},'g-qa');console.log('patch',r.status,r.text.slice(0,200));
for(const a of [bu,ce]){r=await L.api('TRN1','POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots},'g-sync');console.log('sync',a.moduleType,r.status,r.text.slice(0,300));}
r=await L.api('QA2','GET','/api/meetings?mine=true',undefined,'g');console.log(r.status,JSON.stringify(r.j).slice(0,1500));
})();
