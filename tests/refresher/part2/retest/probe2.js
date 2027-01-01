const {L,sheet,crm,members,bid}=require('../ids');
(async()=>{await L.init();
 // is QA Test / bhaumik(deactivated) already a trainee anywhere?
 for(const q of ['QA Test','bhaumik','QA Bulk Mumbai 19','QA Bulk Mumbai 18']){
  const r=await L.api('ADM','GET','/api/trainees/search?q='+encodeURIComponent(q),undefined,'rt-ts');
  console.log('trainee search',q,r.status,(r.j.results||[]).map(x=>x.name+' '+(x.batchName||x.batchId)+' '+(x.academyStatus||'')).join(' ; ').slice(0,500));}
 // LIVE agents with non-chat role not yet trainees
 const r=await L.api('ADM','GET','/api/crm-users?search='+encodeURIComponent('QA Bulk Mumbai 1')+'&limit=100',undefined,'rt-lk');
 console.log(r.j.total,r.j.users.length);
 const st=await L.api('ADM','GET','/api/trainees/search?q=QA%20Bulk%20Mumbai%201',undefined,'rt-ts2');
 console.log((st.j.results||[]).length);
 // staff deactivated: list all crm users inactive with admin-ish role
 const a=await L.api('ADM','GET','/api/crm-users?search=deactivated&limit=100',undefined,'rt-lk2');
 console.log(a.j.users.map(x=>x.first_name+'|'+x.role_name+'|'+x.is_active+'|'+x.email).join('\n'));
})();
