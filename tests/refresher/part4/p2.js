const {login}=require('./lib');
(async()=>{
 const a=await login('refresheradmin2@traya.health');
 const t=(await a.call('GET','/api/refreshers/trainings?pageSize=100')).json.trainings;
 console.log(t.length);for(const x of t)console.log(x.status.padEnd(9),x.id,x.cohortName,'|',x.title,x.assignedCount);
 const co=(await a.call('GET','/api/refreshers/cohorts')).json.cohorts;for(const c of co)console.log(c.id,c.name,c.archived,JSON.stringify(c.roleNames),c.locations,c.houses,c.levels);
 const tid=t.find(x=>x.status==='draft').id;
 const r=await a.call('POST',`/api/refreshers/trainings/${tid}/assignments/resolve`,{identifiers:['refresherqa2@traya.health','refresherqa3@traya.health','refreshertrainer2@traya.health','refresheronboarding@traya.health','refresheradmin1@traya.health']});
 console.log(r.status,r.text);
})();
