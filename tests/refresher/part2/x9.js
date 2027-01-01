const {L,crm,sheet}=require('./ids');
(async()=>{await L.init();
 for(const q of ['TestTrainee','bhaumik','deactivated_']){const r=await L.api('ADM','GET','/api/crm-users?search='+q,undefined,'probe');
  for(const u of r.j.users.filter(u=>u.is_active===false).slice(0,4)){console.log(q,'|',u.first_name,'|',u.email,'|',u.role_name,'|',u.phone_number,'|',u.employee_id,'|',JSON.stringify(u.meta&&u.meta.training_batch));
   const row=[u.first_name,(u.phone_number||'').replace('+91',''),'trainee','','HINDI',u.employee_id||'QAX1','','Male','6','VT1','15-09-1995'];
   const v=await sheet('ONB',9312,[row],{},'DEACT-probe-validate',true);console.log('   validate:',JSON.stringify(v.j.issues.map(i=>i.kind+' '+i.message.slice(0,150)+(i.choices?' '+i.choices:''))));}}
})();
