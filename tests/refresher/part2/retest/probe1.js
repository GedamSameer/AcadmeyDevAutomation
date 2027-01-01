const {L,sheet,crm}=require('../ids');
(async()=>{await L.init();
 for(const n of ['TestTrainee','Dummy Inline Agent','QA Test','QA RT5 Sec Kabir030','bhaumik']){
  const r0=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(n),undefined,'rt-lk');const u=r0.j.users.find(x=>x.first_name===n);
  console.log('==',n,JSON.stringify(u,null,0).slice(0,700));
  const row=[u.first_name,(u.phone_number||'').replace('+91',''),'trainee','','HINDI',u.employee_id||'QAX1','','Male','6','VT1','15-09-1995'];
  const r=await sheet('ONB',9312,[row],{},'rt-probe-'+n,true);console.log('  validate',r.status,JSON.stringify(r.j).slice(0,700));
 }
})();
