const {L,crm,sheet}=require('./ids');
(async()=>{await L.init();
 const r0=await L.api('ADM','GET','/api/crm-users?search=internal.traya.health',undefined,'probe');
 const all=[];for(let off=0;off<3000;off+=500){const r=await L.api('ADM','GET','/api/crm-users?limit=500&offset='+off+'&page='+(off/500+1),undefined,'probe');if(!r.j||!r.j.users)break;all.push(...r.j.users);if(off===0)console.log('page1',r.j.users.length,r.j.total);}
 const seen=new Set();const uniq=all.filter(u=>!seen.has(u.id)&&seen.add(u.id));console.log('unique',uniq.length);
 const inactive=uniq.filter(u=>u.is_active===false&&!(u.meta&&u.meta.training_batch)&&!/partner\.traya|P2 /.test(u.email));
 console.log('inactive w/o batch',inactive.length);console.log(inactive.slice(0,25).map(u=>[u.first_name,u.email,u.role_name,u.phone_number,u.employee_id].join('|')).join('\n'));
})();
