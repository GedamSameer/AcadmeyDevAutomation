const {login,B}=require('../../part5/lib.js');
(async()=>{const s=await login('refresheradmin2@traya.health');
 const ck=Object.entries(s.jar).map(([k,v])=>k+'='+v).join('; ');
 const t=await (await fetch(B+'/',{headers:{cookie:ck}})).text();
 const srcs=[...t.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(m=>m[1]);const out=new Set();
 for(const u of srcs){const x=await (await fetch(B+u)).text();
  for(const m of x.matchAll(/.{260}\/api\/maker-checker[^"'`]{0,60}.{260}/gs))out.add(m[0].replace(/\s+/g,' '));}
 console.log([...out].slice(0,8).join('\n=====\n'));
})();
