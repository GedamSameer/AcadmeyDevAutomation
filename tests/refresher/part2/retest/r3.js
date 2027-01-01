const {L,sheet,members}=require('../ids');
const lk=async(q,fn)=>{const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q)+'&limit=100',undefined,'rt-lk');return r.j.users.find(fn);};
(async()=>{await L.init();
 for(const [n,b] of [[196,9311],[195,9312]]){
  const u=await lk('QA Bulk Mumbai '+n,x=>x.first_name==='QA Bulk Mumbai '+n);
  const row=[u.first_name,u.phone_number.replace('+91',''),'trainee','','HINDI','QARF-C5-'+n,'','Male','6','VT'+n,'15-09-1995'];
  const v=await sheet('ONB',b,[row],{},'RT-L4-'+n,true);console.log(n,'validate',JSON.stringify(v.j.issues));
  const r=await sheet('ONB',b,[row],{},'RT-L4b-'+n);console.log(n,'->',b,r.status,JSON.stringify(r.j.summary),r.j.report[0].onboarded,r.j.report[0].warning);
  const x=(await members(b)).find(y=>y.name===u.first_name);const c=await lk(u.email,y=>y.id===u.id);
  console.log('   tag',x&&x.trainingTag,'rc',x&&x.refresherCount,'| crm',c.is_active,c.role_name,' (before ',u.role_name,')');
 }
})();
