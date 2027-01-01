const {login,B}=require('../../part5/lib.js');
(async()=>{const s=await login('refresheradmin2@traya.health');
 for(const p of ['/api/maker-checker','/api/maker-checker/requests','/api/maker-checker?type=exit','/api/exit-requests','/api/trainees/exit-requests']){const r=await s.call('GET',p);console.log(p,r.status,r.text.slice(0,250));}
 const ck=Object.entries(s.jar).map(([k,v])=>k+'='+v).join('; ');
 const t=await (await fetch(B+'/',{headers:{cookie:ck}})).text();
 const srcs=[...t.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(m=>m[1]);const out=new Set();
 for(const u of srcs){const x=await (await fetch(B+u)).text();
  for(const m of x.matchAll(/["'`]\/api\/[a-z-]*(?:maker|checker|approval|exit-req)[^"'`]*["'`]/gi))out.add(m[0]);
  for(const m of x.matchAll(/.{120}EXIT_REQUIRES_APPROVAL.{250}/gs))out.add('CTX '+m[0].replace(/\s+/g,' '));}
 console.log([...out].join('\n'));
})();
