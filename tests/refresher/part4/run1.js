const {login,call,rec,fx,saveFx}=require('./h');
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),A1=await login('refresheradmin1@traya.health'),T1=await login('refreshertrainer1@traya.health'),T2=await login('refreshertrainer2@traya.health'),ON=await login('refresheronboarding@traya.health'),Q2=await login('refresherqa2@traya.health'),Q3=await login('refresherqa3@traya.health'),Q4=await login('refresherqa4@traya.health');
 Object.assign(fx,{});
 // ---- R1.1 QA / onboarding refused
 let bad=[];for(const [n,s] of [['ONB',ON],['QA2',Q2],['QA3',Q3],['QA4',Q4]]){const r=await call('R1.1',s,'GET','/api/refreshers/trainings');const c=await call('R1.1',s,'GET','/api/refreshers/cohorts');if(![401,403].includes(r.status)||![401,403].includes(c.status))bad.push(n+' '+r.status+'/'+c.status);}
 rec('R1.1',bad.length?'Fail':'Pass','QA / Onboarding get no refresher data (API 403), no sidebar item',bad.length?'Not refused: '+bad.join(', '):'QA2-4 and Onboarding get 403 on trainings and cohorts (UI sidebar checked in ui spec)');
 // ---- R1.2 trainer read-only
 const tl=await call('R1.2',T2,'GET','/api/refreshers/trainings'),cl=await call('R1.2',T2,'GET','/api/refreshers/cohorts');
 const cw=await call('R1.2',T2,'POST','/api/refreshers/cohorts',{name:'QA-P4 trainer must not create',roleIds:['00000000-0000-0000-0000-000000000045'],locations:['Mumbai'],levels:[],houses:[],flags:{canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null},includeCrmUserIds:[],excludeCrmUserIds:[]});
 const cid=cl.json?.cohorts?.[0]?.id;const ce=await call('R1.2',T2,'PUT','/api/refreshers/cohorts/'+cid,{...cl.json.cohorts[0],name:cl.json.cohorts[0].name+' x'});
 const ca=await call('R1.2',T2,'DELETE','/api/refreshers/cohorts/'+cid);
 const ok=tl.status===200&&cl.status===200&&[401,403].includes(cw.status)&&[401,403].includes(ce.status)&&[401,403].includes(ca.status);
 rec('R1.2',ok?'Pass':'Fail','Trainer reads trainings + cohorts; cohort create/edit/archive refused',`trainings ${tl.status}, cohorts ${cl.status}, create ${cw.status}, edit ${ce.status}, archive ${ca.status}`);
 // ---- R1.3 admin
 const aw=await call('R1.3',A2,'POST','/api/refreshers/cohorts',{name:'QA-P4 Cohort Mumbai',roleIds:['00000000-0000-0000-0000-000000000045'],locations:['Mumbai'],levels:[2],houses:['Internal'],flags:{canDoFemalePresc:null,consultDoctor:null,interventionDoctor:null},includeCrmUserIds:[],excludeCrmUserIds:[],includeIdentifiers:[],excludeIdentifiers:[]});
 console.log(aw.status,aw.text.slice(0,400));
})();
