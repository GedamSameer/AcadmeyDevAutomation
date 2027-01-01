const {L,sheet}=require('../ids');
(async()=>{await L.init();
 const seen={};
 for(const q of ['QA Bulk Mumbai 10','QA Bulk Mumbai 11','QA Bulk Mumbai 12','QA Bulk Mumbai 13','QA Bulk Mumbai 17','QA Bulk Mumbai 18','QA Bulk Mumbai 19']){
  const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q)+'&limit=100',undefined,'rt-lk');for(const u of r.j.users)seen[u.id]=u;}
 const us=Object.values(seen).filter(u=>u.is_active&&u.role_name!=='chat'&&!/deactivated/.test(u.email));
 console.log(us.length,'candidates');
 for(const u of us){
  const row=[u.first_name,u.phone_number.replace('+91',''),'trainee','','HINDI','QARF-RT-'+u.first_name.slice(-3),'','Male','6','VT1','15-09-1995'];
  const v=await sheet('ONB',9314,[row],{},'rt-scan',true);
  const kinds=(v.j.issues||[]).map(i=>i.kind||'err').join(',');
  if(kinds==='existing')console.log('CLEAN',u.first_name,u.role_name,JSON.stringify((u.meta||{}).training_batch||null));
 }
})();
