const {L,sheet,members}=require('../ids');
const lk=async(q,fn)=>{const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q)+'&limit=100',undefined,'rt-lk');return r.j.users.find(fn);};
(async()=>{await L.init();
 const t=await lk('deactivated',x=>x.first_name==='TestTrainee');
 console.log('D4 before: active',t.is_active,'role',t.role_name);
 const row=[t.first_name,t.phone_number.replace('+91',''),'trainee','','HINDI',t.employee_id,'','Male','6','VT1','15-09-1995'];
 // D1 explicit skip first (same fixture, must stay untouched)
 let r=await sheet('ONB',9313,[row],{rowDecisions:{[row[1].slice(-10)]:'skip'}},'RT-D1-skip');console.log('D1 skip',r.status,JSON.stringify(r.j.summary),r.j.report[0].reason);
 let c=await lk(t.email,y=>y.id===t.id);console.log('   still inactive?',!c.is_active);
 // trainer cannot reactivate?
 r=await sheet('TRN1',9313,[row],{rowDecisions:{[row[1].slice(-10)]:'reactivate'}},'RT-D4-TRN1');console.log('D4 TRN1 reactivate',r.status,r.j.error||JSON.stringify(r.j.summary));
 c=await lk(t.email,y=>y.id===t.id);console.log('   active after TRN1?',c.is_active);
 // D4: onboarding reactivate
 r=await sheet('ONB',9313,[row],{rowDecisions:{[row[1].slice(-10)]:'reactivate'}},'RT-D4-ONB');console.log('D4 ONB reactivate',r.status,JSON.stringify(r.j.summary||r.j),JSON.stringify((r.j.report||[])[0]));
 c=await lk(t.email,y=>y.id===t.id);console.log('   CRM after: active',c.is_active,'role',c.role_name);
 const x=(await members(9313)).find(y=>y.name===t.first_name);console.log('   trainee',x&&x.trainingTag,x&&x.academyStatus);
})();
