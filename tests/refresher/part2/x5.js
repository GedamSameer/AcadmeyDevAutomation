const L=require('./lib2');
(async()=>{await L.init();
 const f=async n=>{const r=await L.api('TRN1','GET','/api/crm-users?search='+encodeURIComponent(n),undefined,'probe');return r.j.users;};
 for(const n of ['QA Bulk Mumbai 100','QA Bulk Mumbai 101','QA Bulk Mumbai 158','QA Bulk Mumbai 142']){const u=await f(n);console.log(n,u.length,u.map(x=>[x.id,x.first_name,x.email,x.is_active,x.role_name,x.location,x.house,x.employee_id,x.phone_number,JSON.stringify(x.meta&&x.meta.training_batch)].join('|')).join('\n  '));}
})();
