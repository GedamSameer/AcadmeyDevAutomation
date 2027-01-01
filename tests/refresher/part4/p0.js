const {login}=require('./lib');
(async()=>{
 for(const e of ['refresheradmin1','refresheradmin2','refreshertrainer1','refreshertrainer2','refresheronboarding','refresherqa1','refresherqa2','refresherqa3','refresherqa4']){
  try{const s=await login(e+'@traya.health');const me=await s.call('GET','/api/auth/me');console.log(e,me.status,JSON.stringify(me.json?.user&&{role:me.json.user.role,roles:me.json.user.roles,id:me.json.user.id}));}catch(x){console.log(e,'ERR',x.message.slice(0,150))}
 }
 const a=await login('refresheradmin2@traya.health');
 let r=await a.call('GET','/api/refreshers/trainings');console.log(r.status,r.text.slice(0,1500));
 r=await a.call('GET','/api/refreshers/cohorts');console.log(r.status,r.text.slice(0,1200));
 r=await a.call('GET','/api/refreshers/mine');console.log(r.status,r.text.slice(0,300));
})();
