const fs=require('fs');const {login}=require('../lib');
(async()=>{
 const B='batch-322f9daf',Q=JSON.parse(fs.readFileSync('qas.json','utf8'));
 const T1=await login('refreshertrainer1@traya.health'),A=await login('refresheradmin2@traya.health');

 r=await A.call('GET','/api/trainees?batchId='+B);const trs=r.json.trainees;
 const b=(await T1.call('GET','/api/batches/'+B)).json.batch;
 const date=new Date(Date.now()+198e5).toISOString().slice(0,10);
 const times=[['10:00 AM','10:25 AM'],['10:30 AM','10:55 AM'],['11:00 AM','11:25 AM']];
 const mk=(mt,qa)=>({batchId:B,buddyUpDate:date,requiredQaCount:1,assignedQaIds:[qa.id],moduleType:mt,targetDate:date,callsPerQa:4,assignedQas:[{id:qa.id,name:qa.name,email:qa.email}],
  slots:trs.map((t,i)=>({id:`slot-${B}-${mt}-${i+1}`,batchId:B,batchName:b.name,qaId:qa.id,qaName:qa.name,qaEmail:qa.email,traineeId:t.id,traineeName:t.name,traineeEmail:t.email,slotIndex:i,startTime:times[i][0],endTime:times[i][1],durationMinutes:25,cooldownMinutes:5,scheduledDate:date,
   meetingId:'qa-meet-'+t.id+(mt==='certificate'?'-cert':mt==='recertificate'?'-recert1':''),status:'scheduled',moduleType:mt,recertRound:mt==='recertificate'?1:null})),
  slotDurationMinutes:25,breakDurationMinutes:5,firstSlotStartTime:'10:00 AM',assignedAt:new Date().toISOString()});
 const bu=mk('buddy_up',Q.QA2),ce=mk('certificate',Q.QA3),rc=mk('recertificate',Q.QA4);
 r=await T1.call('PATCH','/api/batches/'+B,{traineeIds:trs.map(t=>t.id),qaAssignments:{buddy_up:bu,certificate:ce,recertificate:rc}});console.log('patch',r.status,r.text.slice(0,300));
 for(const a of [bu,ce,rc]){r=await T1.call('POST','/api/buddy-up/sync-slots',{tenantId:'traya',batchId:B,slots:a.slots});console.log('sync',a.moduleType,r.status,r.text.slice(0,250));}
 const g=(await A.call('GET','/api/batches/'+B)).json.batch;console.log(JSON.stringify({status:g.status,dailyUnlock:g.dailyUnlock,unlocked:g.unlockedSessions,qa:Object.fromEntries(Object.entries(g.qaAssignments||{}).map(([k,v])=>[k,v.assignedQas.map(x=>x.email)]))}));
 fs.writeFileSync('fixtures2.json',JSON.stringify({batch:B,trainees:trs.map(t=>({id:t.id,name:t.name})),date,qa:Q},null,1));
 for(const k of ['QA2','QA3','QA4']){const s=await login(Q[k].email);const m=await s.call('GET','/api/meetings?mine=true');console.log(k,m.status,(m.json?.meetings||[]).filter(x=>(x.batchId||'')===B).map(x=>x.meetingId+' '+x.moduleType));}
})();
