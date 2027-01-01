const {login}=require('./lib');
(async()=>{
 for(const e of ['qa.refresher.bulk-mum-168@internal.traya.health','qa.refresher.bulk-mum-180@internal.traya.health','qa.refresher.r3-p08@internal.traya.health']){
  try{const s=await login(e,'password');const me=await s.call('GET','/api/auth/me');console.log(e,me.status,me.text.slice(0,300));const m=await s.call('GET','/api/refreshers/mine');console.log(m.status,m.text.slice(0,300));}catch(x){console.log(e,'ERR',x.message.slice(0,200))}
 }
})();
