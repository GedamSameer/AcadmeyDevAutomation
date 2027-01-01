const {L,sheet,bid}=require('../ids');
(async()=>{await L.init();
 const a=await L.api('ADM','GET','/api/crm-users?search=deactivated&limit=100',undefined,'rt-lk2');
 for(const n of ['TestTrainee','Dummy Inline Agent','QA Bulk Mumbai 163']){
  const u=a.j.users.find(x=>x.first_name===n);console.log('==',n,u.id,u.phone_number,u.employee_id,u.role_name,JSON.stringify(u.meta).slice(0,200));
  const row=[u.first_name,(u.phone_number||'').replace('+91',''),'trainee','','HINDI',u.employee_id||'QAX1','','Male','6','VT1','15-09-1995'];
  const r=await sheet('ONB',9313,[row],{},'rt-probe-'+n,true);console.log('  validate',r.status,JSON.stringify(r.j.issues||r.j).slice(0,600));
  const t=await L.api('ADM','GET','/api/trainees/search?q='+encodeURIComponent(n),undefined,'rt-ts');console.log('  trainee?',(t.j.results||[]).map(x=>x.name+' '+x.batchId+' '+x.academyStatus).join(';'));
 }
 const b=await L.api('ADM','GET','/api/batches',undefined,'rt-b');console.log((b.j.batches||b.j||[]).map?.(x=>x.id+' '+x.name+' '+x.status+' '+(x.startDate||'')).slice(-25).join('\n'));
})();
