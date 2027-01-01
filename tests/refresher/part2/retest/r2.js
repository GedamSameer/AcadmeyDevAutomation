const {L,addExisting,members}=require('../ids');
const lk=async(q,fn)=>{const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q)+'&limit=100',undefined,'rt-lk');return r.j.users.find(fn||(()=>true));};
(async()=>{await L.init();
 for(const n of [103,198,197]){const u=await lk('QA Bulk Mumbai '+n,x=>x.first_name==='QA Bulk Mumbai '+n);console.log(n,u.role_name,u.is_active,JSON.stringify(u.meta).slice(0,400));}
 const m=await members(9311);
 for(const n of ['QA Bulk Mumbai 103','QA Bulk Mumbai 198','QA Bulk Mumbai 199','QA Bulk Mumbai 100']){const x=m.find(y=>y.name===n);console.log(n,x&&JSON.stringify({tag:x.trainingTag,rc:x.refresherCount,kind:x.kind,prev:x.previousBatches,status:x.academyStatus,onboardedVia:x.onboardedVia,src:x.source,type:x.traineeType}));}
 // control: Add existing for LIVE 197 into 9311
 const u=await lk('QA Bulk Mumbai 197',x=>x.first_name==='QA Bulk Mumbai 197');
 const r=await addExisting('TRN1',9311,u,{},'RT-L4-control-addExisting-197');console.log('control add-existing',r.status,r.j.trainingTag,r.j.message);
})();
