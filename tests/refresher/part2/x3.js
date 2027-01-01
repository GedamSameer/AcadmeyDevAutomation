const L=require('./lib2');
(async()=>{await L.init();
 const q='?q=qa.refresher.bulk-mum-142';
 for(const p of ['/api/crm-users','/api/crm/search','/api/crm-search','/api/trainees/crm-search','/api/trainees/lookup','/api/trainees/existing','/api/bulk-data/search','/api/bulk-data/lookup','/api/bulk-data/existing','/api/onboard-existing/lookup','/api/onboarded-users','/api/crm-embed','/api/crm-users/search','/api/users/crm','/api/staff/search','/api/crm/staff']){
  const r=await L.api('TRN1','GET',p+q,undefined,'probe');
  console.log(p,r.status,r.status===200?r.text.slice(0,200).replace(/\s+/g,' '):'');}
})();
