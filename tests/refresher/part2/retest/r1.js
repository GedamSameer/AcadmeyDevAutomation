const {L,sheet,addExisting,members,bid}=require('../ids');
const sum=r=>{const j=r.j||{};const rep=(j.report||[])[0]||{};return `${r.status} ${j.code||''} ${j.error||''} ${j.message||''} ${j.summary?JSON.stringify(j.summary):''} acct=${rep.account} onb=${rep.onboarded} ${rep.reason||''} ${rep.warning||''}`.trim().slice(0,420);};
const lk=async(q,fn)=>{const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent(q)+'&limit=100',undefined,'rt-lk');return r.j.users.find(fn);};
const crmNow=async(u)=>{const x=await lk(u.email,y=>y.id===u.id);return x?`active=${x.is_active} role=${x.role_name}`:'?';};
const tag=async(batchNo,name)=>{const x=(await members(batchNo)).find(m=>m.name===name);return x?`${x.trainingTag} traineeId=${x.id}`:'(not in batch)';};
(async()=>{await L.init();
 // L4: LIVE agents via master sheet (ONB) into 9311
 for(const n of [198,199]){
  const u=await lk('QA Bulk Mumbai '+n,x=>x.first_name==='QA Bulk Mumbai '+n);
  console.log('L4 before',u.first_name,crmNow&&`active=${u.is_active} role=${u.role_name}`);
  const row=[u.first_name,u.phone_number.replace('+91',''),'trainee','','HINDI','QARF-RT-'+n,'','Male','6','VT'+n,'15-09-1995'];
  const r=await sheet('ONB',9311,[row],{},'RT-L4-'+n);console.log('L4 sheet',sum(r));
  console.log('L4 after ',await tag(9311,u.first_name),'|',await crmNow(u));
 }
 // D3: Add existing with deactivated staff (support role) as ADM into 9312
 const d=await lk('Dummy Inline Agent',x=>x.first_name==='Dummy Inline Agent');
 console.log('D3 before',d.email,d.role_name,d.is_active);
 let r=await addExisting('ADM',9312,{...d,phone_number:'1234567899'},{},'RT-D3-ADM');console.log('D3 ADM',sum(r));
 console.log('D3 after',await tag(9312,d.first_name),'|',await crmNow(d));
 r=await addExisting('TRN1',9312,{...d,phone_number:'1234567899'},{},'RT-D3-TRN1');console.log('D3 TRN1',sum(r));
 // D1: deactivated non-staff, no decision
 const t=await lk('deactivated',x=>x.first_name==='TestTrainee');
 const row=[t.first_name,t.phone_number.replace('+91',''),'trainee','','HINDI',t.employee_id,'','Male','6','VT1','15-09-1995'];
 r=await sheet('ONB',9313,[row],{},'RT-D1',true);console.log('D1 validate',r.status,JSON.stringify(r.j.issues).slice(0,300));
 r=await sheet('ONB',9313,[row],{},'RT-D1-nodecision');console.log('D1 no decision',sum(r));
 console.log('D1 after',await tag(9313,t.first_name),'|',await crmNow(t));
})();
