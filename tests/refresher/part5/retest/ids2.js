const fs=require('fs');const {login}=require('../lib');(async()=>{const A=await login('refresheradmin2@traya.health');const Q={};
for(const [k,e] of [['QA2','refresherqa2'],['QA3','refresherqa3'],['QA4','refresherqa4']]){const r=await A.call('GET','/api/crm-users?search='+e+'@');const u=(r.json.users||[]).find(x=>x.email===e+'@traya.health');Q[k]={id:u.id,name:u.first_name,email:u.email,isQuality:u.meta?.is_quality};}
console.log(JSON.stringify(Q));fs.writeFileSync('qas.json',JSON.stringify(Q,null,1));})();
