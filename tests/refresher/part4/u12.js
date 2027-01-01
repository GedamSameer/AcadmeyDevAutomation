const {open,B}=require('./ui');const {login,fx,saveFx}=require('./h');const fs=require('fs');
(async()=>{
 const T1=await login('refreshertrainer1@traya.health');
 const t=(await T1.call('POST','/api/refreshers/trainings',{cohortId:fx.cohort,title:'QA-P4 R4 Publish dialog (draft)',objective:'QA-P4 R4.2 dialog. Draft only, do not publish.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:{required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]}})).json.training;fx.pd=t.id;saveFx();
 await T1.call('POST','/api/refreshers/trainings/'+t.id+'/assignments',{crmUserIds:fx.pool.slice(0,3),reason:'content_update',sessionId:null,source:'manual'});
 const u=await open('refresheradmin2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
 await p.getByRole('button',{name:/^QA-P4 R4 Publish dialog/}).first().click();await p.waitForTimeout(3000);
 await u.shot('R4.1-1-draft-3-assigned-no-email');
 const det=p.getByRole('dialog',{name:/QA-P4 R4 Publish dialog/});const t1=(await det.innerText()).replace(/\n+/g,' | ');console.log('draft detail:',t1.slice(0,500));
 await p.getByRole('button',{name:'Publish',exact:true}).first().click();await p.waitForTimeout(2000);await u.shot('R4.2-1-publish-dialog');
 const d=p.getByRole('dialog').last();const t2=(await d.innerText()).replace(/\n+/g,' | ');console.log('publish dialog:',t2);
 fs.writeFileSync('ui-r42.json',JSON.stringify({draft:t1.slice(0,500),dialog:t2}));
 await u.browser.close();
})();
