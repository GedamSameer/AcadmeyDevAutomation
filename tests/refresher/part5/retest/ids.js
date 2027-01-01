const fs=require('fs');const {login}=require('../lib');(async()=>{const Q=JSON.parse(fs.readFileSync('qas.json','utf8'));
for(const k of ['QA2','QA3','QA4']){const s=await login(Q[k].email);const m=await s.call('GET','/api/auth/me');console.log(k,m.text.slice(0,400));}
const A=await login('refresheradmin2@traya.health');
for(const p of ['/api/crm-users?search=refresherqa','/api/qa-users','/api/users/qa']){const r=await A.call('GET',p);console.log(p,r.status,r.text.slice(0,500));}
})();
