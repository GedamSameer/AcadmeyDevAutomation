const {L,crm}=require('./ids');
(async()=>{await L.init();
 const pool=(await L.api('ADM','GET','/api/trainees/pool',undefined,'pool')).j;
 for(const p of pool.filter(x=>/QA Bulk|QA Refresher/.test(x.name))){const u=await crm('ADM',p.name);console.log(p.name,'|',p.traineeId,'|',p.academyStatus,'|',p.accountStatus,'| crm active:',u&&u.is_active,'|',u&&u.email,'| elig',p.reentryEligible);}
 // other deactivated crm accounts
 for(const q of ['deactivated','QA Deact','Deact']){const r=await L.api('ADM','GET','/api/crm-users?search='+q,undefined,'probe');console.log(q,r.j.total,r.j.users.slice(0,8).map(u=>u.first_name+'|'+u.email+'|'+u.is_active).join(' ; '));}
 const r=await L.api('ADM','GET','/api/crm-users?is_active=false&limit=100',undefined,'probe');console.log('inactive filter',r.j.total,JSON.stringify(r.j.appliedFilters));
})();
