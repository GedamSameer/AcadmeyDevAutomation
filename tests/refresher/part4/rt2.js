const {login}=require('./lib');const fx=require('./fx.json');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');const out={};
 // R2.5
 const coh=(await A2.call('GET','/api/refreshers/cohorts')).json.cohorts.find(c=>c.id===fx.cohort);
 const usage=await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/usage`);
 const e1=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune']});
 const e2=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,locations:['Mumbai','Pune'],confirmInUse:true});
 const back=await A2.call('PUT','/api/refreshers/cohorts/'+fx.cohort,{...coh,confirmInUse:true});
 out.r25={usage:[usage.status,usage.text.slice(0,300)],noConfirm:[e1.status,e1.text.slice(0,300)],confirm:[e2.status,e2.json?.code||'',e2.text.slice(0,120)],restore:back.status};
 // R4.2 republish a published refresher that already has assignees (coach read check)
 const t=fx.rc;const before=(await T1.call('GET','/api/refreshers/trainings/'+t)).json;
 out.r42={assignees:before.assignments.length,beforeEmail:before.assignments.map(a=>a.emailStatus+(a.emailError?':'+a.emailError:''))};
 const un=await T1.call('PUT','/api/refreshers/trainings/'+t,{status:'draft'});out.r42.unpublish=[un.status,un.text.slice(0,150)];
 let pub=await T1.call('PUT','/api/refreshers/trainings/'+t,{status:'published'});out.r42.publish1=[pub.status,pub.text.slice(0,200)];
 if(pub.json?.code==='REACK_DECISION_REQUIRED'){pub=await T1.call('PUT','/api/refreshers/trainings/'+t,{status:'published',requireReack:false});out.r42.publish2=[pub.status,JSON.stringify(pub.json.notifications)];}
 await sleep(6000);
 const after=(await T1.call('GET','/api/refreshers/trainings/'+t)).json;
 out.r42.afterEmail=after.assignments.map(a=>a.emailStatus+(a.emailError?':'+a.emailError:'')+' sentAt='+a.emailSentAt);out.r42.status=after.training.status;
 console.log(JSON.stringify(out,null,1));fs.writeFileSync('rt2.json',JSON.stringify(out,null,1));
})();
