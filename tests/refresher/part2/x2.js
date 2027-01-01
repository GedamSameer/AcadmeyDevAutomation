const L=require('./lib2');
(async()=>{await L.init();
 for(const p of ['/api/users?q=QA%20Bulk%20Mumbai%20100','/api/users?search=QA%20Bulk%20Mumbai%20100','/api/users/search?q=QA%20Bulk%20Mumbai%20100','/api/crm/users?q=QA%20Bulk%20Mumbai%20100','/api/onboard-existing/search?q=QA%20Bulk%20Mumbai%20100','/api/onboard-existing?q=QA%20Bulk%20Mumbai%20100']){
  const r=await L.api('TRN1','GET',p,undefined,'probe');
  console.log(p,r.status,r.text.slice(0,300).replace(/\s+/g,' '));}
})();
