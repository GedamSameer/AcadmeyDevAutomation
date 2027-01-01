const {login}=require('./lib');
(async()=>{
 const A=await login('refresheradmin2@traya.health');
 const t=(await A.call('GET','/api/trainees?limit=2000&page=1')).json.trainees.filter(x=>/QA Bulk Mumbai/.test(x.name));
 for(const x of t)console.log(x.name,x.status,x.academyStatus,x.batchId,x.startedAt,x.email,x.createdAt);
})();
