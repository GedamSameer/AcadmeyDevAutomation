const L=require('../lib2');
(async()=>{await L.init();
 for(const q of ['deactivated','QA Test','test.','QA Bulk Mumbai 1']){
  const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q),undefined,'rt-disc');
  const u=(r.j&&r.j.users)||[];console.log(q,r.status,u.length);
  for(const x of u.slice(0,60))console.log('  ',x.first_name,'|',x.email,'|',x.role_name,'|active=',x.is_active,'|',x.id);
 }
 const r=await L.api('ADM','GET','/api/crm-users?is_active=false&limit=100',undefined,'rt-disc2');console.log(r.status,Object.keys(r.j||{}),(r.j.users||[]).length);
 for(const x of (r.j.users||[]).slice(0,40))console.log('  ',x.first_name,'|',x.email,'|',x.role_name,'|active=',x.is_active);
})();
