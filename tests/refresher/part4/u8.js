const {open,B}=require('./ui');const {login,call,rec,fx,saveFx}=require('./h');const fs=require('fs');
(async()=>{
 const T1=await login('refreshertrainer1@traya.health');const A2=await login('refresheradmin2@traya.health');
 const tr=(await A2.call('GET','/api/trainees?limit=2000&page=1')).json.trainees.find(x=>x.name==='QA Bulk Mumbai 103');
 const ag=[];for(let p=1;p<=2;p++)ag.push(...(await A2.call('GET',`/api/refreshers/cohorts/${fx.cohort}/agents?pageSize=100&page=${p}`)).json.agents);
 const a=ag.find(x=>x.name==='QA Bulk Mumbai 103');console.log('trainee',tr.id,tr.userId,'agent',a?.crmUserId);
 const as=await call('R6.5',T1,'POST','/api/refreshers/trainings/'+fx.r4+'/assignments',{crmUserIds:[a.crmUserId],reason:'content_update',sessionId:null,source:'manual'});console.log('assigned',as.status,as.json.created?.length);
 const u=await open('refresheradmin2@traya.health');const p=u.page;
 await p.goto(B+'/trainee/'+tr.id,{waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
 const t=await u.text();const m=t.match(/.{0,100}Refresher training.{0,300}/i);console.log('card:',m&&m[0]);await u.shot('R6.5-trainee-profile');
 const ok=/refresher/i.test(t);fs.writeFileSync('ui-r65.json',JSON.stringify({trainee:tr.id,card:m&&m[0],ok}));
 await u.browser.close();
})();
