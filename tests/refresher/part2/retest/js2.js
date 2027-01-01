const {login,B}=require('../../part5/lib.js');
(async()=>{const s=await login('refresheradmin2@traya.health');
 const ck=Object.entries(s.jar).map(([k,v])=>k+'='+v).join('; ');
 const t=await (await fetch(B+'/',{headers:{cookie:ck}})).text();
 const srcs=[...t.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(m=>m[1]);
 for(const u of srcs){const x=await (await fetch(B+u)).text();
  for(const m of x.matchAll(/.{300}\/exit`.{500}/gs))console.log(u,'\n',m[0],'\n-----');}
 const r=await s.call('GET','/api/trainees/tr-d75e3125/exit-info');console.log(r.status,r.text.slice(0,600));
})();
