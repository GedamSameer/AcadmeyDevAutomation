const {login}=require('./lib');const fx=require('./fx.json');
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const me=await A2.call('GET','/api/auth/me');console.log('me',me.status,me.text.slice(0,200));
 const a=await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=5`);console.log('agents',a.status,a.text.slice(0,300));
 const c=await A2.call('GET','/api/refreshers/cohorts');console.log('cohorts',c.status,c.text.slice(0,200));
 const p=await A2.call('POST','/api/refreshers/cohorts/preview',{roleIds:['00000000-0000-0000-0000-000000000045'],levels:[2],houses:['Internal'],locations:['Mumbai'],flags:{canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null},includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[]});console.log('preview',p.status,p.text.slice(0,200));
 const t=await T1.call('GET','/api/refreshers/trainings/'+fx.r4);console.log('r4',t.status,t.text.slice(0,200));
})();
