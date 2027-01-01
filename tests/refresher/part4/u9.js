const {open,B}=require('./ui');const {login,fx,saveFx}=require('./h');const fs=require('fs');
(async()=>{
 const A2=await login('refresheradmin2@traya.health');
 const t=(await A2.call('POST','/api/refreshers/trainings',{cohortId:fx.cohort,title:'QA-P4 R4 By batch check (draft)',objective:'QA-P4 R4.7. Draft only, do not publish.',materials:[{kind:'link',title:'QA link',url:'https://example.com/qa-p4'}],live:{required:false,trainerName:null,scheduledAt:null,meetLink:null,sessions:[{id:'s1',label:null,trainerName:null,scheduledAt:null,meetLink:null,notifiedAt:null}]}})).json.training;fx.bb=t.id;saveFx();
 const u=await open('refresheradmin2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
 await p.getByRole('button',{name:/^QA-P4 R4 By batch check/}).first().click();await p.waitForTimeout(3000);
 await p.getByRole('button',{name:'Assign agents'}).click();const ad=p.getByRole('dialog',{name:/^Assign agents/});await ad.waitFor();await p.waitForTimeout(1500);
 await ad.getByRole('tab',{name:/^By batch/}).click();await p.waitForTimeout(2000);await u.shot('R4.7-1-by-batch-tab');
 const cb=ad.getByRole('combobox').first();const isSel=await cb.evaluate(el=>el.tagName==='SELECT');let opts=[];
 if(isSel){opts=await cb.locator('option').allInnerTexts();}else{await cb.click();await p.waitForTimeout(800);opts=await p.getByRole('option').allInnerTexts();}
 console.log('batches',opts.length,opts.slice(0,25).join(' | '));fs.writeFileSync('ui-r47-batches.json',JSON.stringify(opts));
 await u.browser.close();
})();
