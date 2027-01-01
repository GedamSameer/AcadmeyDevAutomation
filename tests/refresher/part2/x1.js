const L=require('./lib2');
(async()=>{await L.init();
 for(const q of ['QA Bulk Mumbai 100','QA Bulk Mumbai 158','QA Bulk Mumbai 142']){
  const r=await L.api('TRN1','GET','/api/trainees/search?q='+encodeURIComponent(q),undefined,'probe');
  console.log(q,r.status,JSON.stringify(r.j).slice(0,900));}
})();
