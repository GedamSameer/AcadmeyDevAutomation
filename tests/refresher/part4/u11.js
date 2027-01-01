const {open,B}=require('./ui');const fs=require('fs');
(async()=>{
 const u=await open('refresheradmin2@traya.health');const p=u.page;const out={};
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4000);
 await p.getByRole('button',{name:/^Cohorts/}).or(p.getByRole('tab',{name:/^Cohorts/})).first().click();await p.waitForTimeout(2000);
 await p.getByRole('button',{name:'New cohort'}).click();await p.waitForTimeout(2000);
 const d=p.getByRole('dialog').last();console.log((await d.innerText()).replace(/\n+/g,' | ').slice(0,700));await u.shot('R2.1-1-new-cohort-empty');
 const save=d.getByRole('button',{name:/^(Save|Create)/}).first();out.emptySaveDisabled=await save.isDisabled().catch(()=>'?');
 if(!out.emptySaveDisabled){await save.click();await p.waitForTimeout(1200);out.emptyMsg=(await d.innerText()).replace(/\n+/g,' | ').slice(-250);}
 await u.shot('R2.1-2-save-empty');
 const name=d.getByRole('textbox').first();await name.fill('QA-P4 UI name only');await p.waitForTimeout(600);
 out.nameOnlySaveDisabled=await save.isDisabled().catch(()=>'?');if(!out.nameOnlySaveDisabled){await save.click();await p.waitForTimeout(1200);out.nameOnlyMsg=(await d.innerText()).replace(/\n+/g,' | ').slice(-250);}
 await u.shot('R2.1-3-name-only');
 console.log(JSON.stringify(out));fs.writeFileSync('ui-r21.json',JSON.stringify(out));
 await u.browser.close();
})();
