const {login}=require('./lib');
(async()=>{
 const A=await login('refresheradmin2@traya.health');
 const r=await A.call('GET','/api/refreshers/cohorts/d8d7b8a7-09c4-48e5-8605-bbc649a3f92d/agents?pageSize=500');
 const names=new Set((r.json.agents||[]).map(a=>a.name));console.log(r.json.total,names.size);
 const miss=[];for(let n=100;n<=200;n++)if(!names.has('QA Bulk Mumbai '+n))miss.push(n);console.log('missing numbers 100-200:',miss.join(','));
 console.log(Object.keys((r.json.agents||[])[0]||{}));
 // cohort-search the missing ones
 const pv=await A.call('POST','/api/refreshers/cohorts/preview',{roleIds:[],levels:[],houses:[],locations:[],flags:{canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null},includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:miss.slice(0,12).map(n=>`qa.refresher.bulk-mum-${n}@internal.traya.health`),excludeIdentifiers:[]});console.log(pv.status,pv.text.slice(0,300));
})();
