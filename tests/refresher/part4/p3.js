const {login,call,fx,saveFx}=require('./h');
(async()=>{
 const A=await login('refresheradmin2@traya.health');
 fx.cohort='56bb4f88-c322-4592-b2e8-971c5ce67541';saveFx();
 const mk=async(title,extra={})=>(await call('p',A,'POST','/api/refreshers/trainings',{cohortId:fx.cohort,title,objective:'QA-P4 probe',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:{required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]},...extra})).json?.training;
 const t=await mk('QA-P4 route probe');console.log(t&&t.id,t&&t.status);
 for(const [m,p,b] of [['POST','publish',{}],['POST','unpublish',{}],['POST','archive',{}],['POST','restore',{}],['PUT','',{status:'published'}]]){const r=await call('p',A,m,`/api/refreshers/trainings/${t.id}${p?'/'+p:''}`,b);console.log(m,p,r.status,r.text.slice(0,250));}
 const g=await call('p',A,'GET',`/api/refreshers/trainings/${t.id}`);console.log(g.status,JSON.stringify(g.json.training?.status),Object.keys(g.json));
 const e=await call('p',A,'GET',`/api/refreshers/trainings/${t.id}/events`);console.log(e.status,e.text.slice(0,300));
})();
