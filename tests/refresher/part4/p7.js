const {login}=require('./lib');
(async()=>{
 const A=await login('refresheradmin2@traya.health');
 const c='d8d7b8a7-09c4-48e5-8605-bbc649a3f92d';
 let all=[];for(let p=1;p<=3;p++){const r=await A.call('GET',`/api/refreshers/cohorts/${c}/agents?pageSize=100&page=${p}`);all=all.concat(r.json.agents||[]);}
 const nums=new Set(all.map(a=>+((a.name.match(/Mumbai (\d+)/)||[])[1]||0)));console.log(all.length,[...nums].filter(Boolean).length);
 const part2=['100','101','104','105','107'];
 // trainees list: are they onboarded as trainees now?
 for(const n of [100,101,104,105,107,102,103,106]){const r=await A.call('GET',`/api/trainees?search=${encodeURIComponent('QA Bulk Mumbai '+n)}`);console.log(n,'in cohort',nums.has(n),'trainee search',r.status,(r.json?.trainees||r.json?.items||[]).length, r.text.slice(0,120));}
})();
