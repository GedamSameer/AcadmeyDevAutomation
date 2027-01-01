const {login}=require('./lib');
(async()=>{
 const A=await login('refresheradmin2@traya.health');
 const r=await A.call('GET','/api/trainees?limit=2000&page=1');const t=r.json.trainees||[];console.log(r.status,t.length,Object.keys(t[0]||{}).join(','));
 const m=t.filter(x=>/QA Bulk Mumbai/.test(x.name||x.fullName||''));console.log(m.map(x=>(x.name||x.fullName)+' '+(x.status||x.state)).join(' | '));
})();
