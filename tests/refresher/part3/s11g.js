const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,360);const {B}=require('./s11.json');
const slot=(b,qa,t,i,round,date,time,end)=>({id:`slot-${b.id}-recert${round}-${t.id}`,batchId:b.id,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:i,startTime:time,endTime:end,durationMinutes:25,cooldownMinutes:5,scheduledDate:date,meetingId:`qa-meet-${t.id}-recert${round}`,status:'scheduled',moduleType:'recertificate',recertRound:round});
(async()=>{await L.init(['ADM','TRN1','QA2']);
 const b=await H.batch(B);const q=await H.crmId('ADM','refresherqa2@traya.health');const qa={id:q.id,name:'Refresher QA2',email:q.email};const ms=await H.members(B);
 const body=(round,sl)=>({moduleType:'recertificate',recertRound:round,buddyUpDate:'2026-12-20',callsPerQa:4,slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:sl[0].startTime,slots:sl});
 let 
 // S11.2: round 2 slot while round 1 open
 r=await L.api('ADM','POST',`/api/batches/${B}/qa-assignment`,body(2,[slot(b,qa,ms[0],0,2,'2026-12-20','09:00 AM','09:25 AM')]),'S11.2-round2-while-round1-open');console.log('S11.2 round2 slot',r.status,J(r.j));
 // round 1 for both
 const sl=ms.map((t,i)=>slot(b,qa,t,i,1,'2026-12-20',['10:00 AM','10:30 AM'][i],['10:25 AM','10:55 AM'][i]));
 r=await L.api('ADM','POST',`/api/batches/${B}/qa-assignment`,body(1,sl),'S11.3-round1-assign');console.log('round1 assign',r.status,J(r.j&&r.j.error));
 for(const t of ms){const rc=(await H.members(B)).find(x=>x.id===t.id).recertification;console.log(t.name.slice(-9),'recert',J(rc));}
})();
