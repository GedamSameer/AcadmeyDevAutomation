const {login,call,rec,fx,saveFx,Sleep}=require('./h');
const base='/api/refreshers/trainings/';
const live0={required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]};
(async()=>{
 const A2=await login('refresheradmin2@traya.health'),T1=await login('refreshertrainer1@traya.health');
 const Q2=await login('refresherqa2@traya.health'),Q3=await login('refresherqa3@traya.health'),Q4=await login('refresherqa4@traya.health');
 const t=(await call('R4.8',T1,'POST',base.slice(0,-1),{cohortId:fx.cohortCoach,title:'QA-P4 Coach read check',objective:'QA-P4 R4.8/R5: coach side. QA fixtures only.',materials:[{kind:'link',title:'QA read link',url:'https://example.com/qa-p4-read'}],live:live0})).json.training;fx.rc=t.id;
 await call('R4.8',T1,'PUT',base+t.id,{status:'published'});
 const ids=fx.coachIds;
 const a=await call('R4.8',T1,'POST',base+t.id+'/assignments',{crmUserIds:ids,reason:'content_update',sessionId:null,source:'manual'});console.log('assigned',a.status,a.json.created?.length,JSON.stringify(a.json.notifications));
 const m=await Q2.call('GET','/api/refreshers/mine');console.log('mine qa2',m.status,m.text.slice(0,900));
 saveFx();
})();
