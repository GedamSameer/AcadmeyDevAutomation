const L=require('./lib3');const {H}=L;const J=o=>JSON.stringify(o===undefined?null:o).slice(0,380);const {B}=require('./s11.json');
const slot=(b,qa,t,i,round,date,time,end)=>({id:`slot-${b.id}-recert${round}-${t.id}`,batchId:b.id,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:i,startTime:time,endTime:end,durationMinutes:25,cooldownMinutes:5,scheduledDate:date,meetingId:`qa-meet-${t.id}-recert${round}`,status:'scheduled',moduleType:'recertificate',recertRound:round});
(async()=>{await L.init(['ADM','TRN1','QA2']);const round=+process.argv[2];const day=process.argv[3];
 const b=await H.batch(B);const q=await H.crmId('ADM','refresherqa2@traya.health');const qa={id:q.id,name:'Refresher QA2',email:q.email};let ms=await H.members(B);
 for(const t of ms){const r=await L.api('ADM','POST','/api/trainees/'+t.id+'/recert-decision',{round:round-1,action:'ALLOW_NEXT',note:'QA P3 S11.3'},'S11.3-allow-next-'+round);console.log(t.name.slice(-9),'ALLOW_NEXT',r.status,J(r.j&&(r.j.error||r.j.trainee&&r.j.trainee.recertification)));}
 ms=await H.members(B);const sl=ms.map((t,i)=>slot(b,qa,t,i,round,day,['10:00 AM','10:30 AM'][i],['10:25 AM','10:55 AM'][i]));
 let r=await L.api('ADM','POST',`/api/batches/${B}/qa-assignment`,{moduleType:'recertificate',recertRound:round,buddyUpDate:day,callsPerQa:4,slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:'10:00 AM',slots:sl},'S11.3-assign-r'+round);console.log('assign r'+round,r.status,J(r.j&&r.j.error));
 for(const t of ms){const rc=t.recertification;const forms=(await H.members(B)).find(x=>x.id===t.id).recertification.roundForms;const f=forms[round-1]||forms[0];
  const body=await H.certBody('QA2',f,t,`qa-meet-${t.id}-recert${round}`,0,B,false);body.recertRound=round;const x=await L.api('QA2','POST','/api/cms/forms/'+f+'/submissions',body,`S11.3-recert${round}-${f}`);console.log(t.name.slice(-9),f,x.status,J(x.j&&(x.j.error||x.j.outcome&&{d:x.j.outcome.decided,rc:x.j.outcome.recertification,ex:x.j.outcome.exited}))); }
 for(const t of await H.members(B))console.log('  ',t.name.slice(-9),t.academyStatus,'recert',J(t.recertification));
 const pool=(await L.api('ADM','GET','/api/trainees/pool')).j.filter(p=>/Rohan880|Mumbai 122/.test(p.name));console.log('pool',J(pool.map(p=>[p.name,p.academyStatus,p.exitType])));
})();
