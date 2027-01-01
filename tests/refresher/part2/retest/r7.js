const {L,members}=require('../ids');
(async()=>{await L.init();
 const r=await L.api('ADM','GET','/api/crm-users/c7e2640e-7877-4c91-bb5e-b670d7cd6644',undefined,'rt-d4-after');console.log(r.status,JSON.stringify(r.j).slice(0,600));
 const r2=await L.api('ADM','GET','/api/crm-users?search=TestTrainee&limit=50',undefined,'rt-d4-after2');for(const u of r2.j.users)console.log(u.first_name,u.email,u.is_active,u.role_name,u.id);
 const x=(await members(9313)).find(y=>/TestTrainee/.test(y.name));console.log('trainee',JSON.stringify(x&&{name:x.name,tag:x.trainingTag,st:x.academyStatus,id:x.id}));
 const ev=require('fs').readFileSync('log.json','utf8');const l=JSON.parse(ev).filter(e=>e.tag==='RT-D4-TRN1').pop();console.log(JSON.stringify(l.res).slice(0,900));
})();
