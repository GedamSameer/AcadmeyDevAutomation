const fs=require('fs');const {login}=require('../lib');
(async()=>{const T1=await login('refreshertrainer1@traya.health'),A=await login('refresheradmin2@traya.health');
 for(const p of ['/api/qa-evaluators','/api/users?role=quality','/api/quality/evaluators','/api/buddy-up/qas','/api/qa-users']){const r=await A.call('GET',p);console.log(p,r.status,r.text.slice(0,500));}
})();
