const {login,B}=require('../../part5/lib.js');
(async()=>{const s=await login('refresheradmin2@traya.health');
 const h=await s.call('GET','/');const t=await (await fetch(B+'/',{headers:{cookie:Object.entries(s.jar).map(([k,v])=>k+'='+v).join('; ')}})).text();
 const srcs=[...t.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(m=>m[1]);console.log(srcs.length,srcs.slice(0,5));
 const hits=new Set();
 for(const u of srcs){const x=await (await fetch(u.startsWith('http')?u:B+u)).text();
  for(const m of x.matchAll(/["'`](\/api\/[^"'`]{0,80})["'`]/g))if(/exit|break|pool|status|deactiv|drop/i.test(m[1]))hits.add(m[1]);
  for(const m of x.matchAll(/.{80}EXITED_BREAK.{120}/g))if(/api|fetch|method/.test(m[0]))hits.add('CTX '+m[0]);}
 console.log([...hits].slice(0,60).join('\n'));
})();
