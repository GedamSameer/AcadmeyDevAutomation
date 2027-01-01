const {login,B}=require('../../part5/lib.js');
(async()=>{const s=await login('refresheradmin2@traya.health');
 const ck=Object.entries(s.jar).map(([k,v])=>k+'='+v).join('; ');
 const t=await (await fetch(B+'/',{headers:{cookie:ck}})).text();
 const srcs=[...t.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(m=>m[1]);
 const set=new Set();
 for(const u of srcs){const x=await (await fetch(B+u)).text();
  for(const m of x.matchAll(/\/api\/trainees\/\$\{[^}]*\}\/?([a-z-]*)/g))set.add(m[0]);
  for(const m of x.matchAll(/.{200}reason:"?(break|performance).{200}/gs))set.add('CTX '+m[0].replace(/\s+/g,' '));
  for(const m of x.matchAll(/.{160}"EXITED_PERFORMANCE".{160}/g))set.add('CTX2 '+m[0]);}
 console.log([...set].join('\n'));
})();
