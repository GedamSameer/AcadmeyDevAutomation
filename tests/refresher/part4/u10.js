const {open,B}=require('./ui');const {login,fx}=require('./h');const fs=require('fs');
(async()=>{
 const u=await open('refresheradmin2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
 await p.getByRole('button',{name:/^QA-P4 R4 By batch check/}).first().click();await p.waitForTimeout(3000);
 await p.getByRole('button',{name:'Assign agents'}).click();const ad=p.getByRole('dialog',{name:/^Assign agents/});await ad.waitFor();await p.waitForTimeout(1500);
 await ad.getByRole('tab',{name:/^By batch/}).click();await p.waitForTimeout(1500);
 const cb=ad.getByRole('combobox').first();
 if(await cb.evaluate(el=>el.tagName==='SELECT')){const o=(await cb.locator('option').allInnerTexts()).find(t=>/Online \/ Probeg 9311/.test(t));await cb.selectOption({label:o});}else{await cb.click();await p.getByRole('option',{name:/Online \/ Probeg 9311/}).first().click();}
 await p.waitForTimeout(1500);await ad.getByRole('button',{name:/^Check batch members/}).click();await p.waitForTimeout(4000);await u.shot('R4.7-2-batch-preview');
 const txt=(await ad.innerText()).split('\n').map(s=>s.trim()).filter(Boolean);const i=txt.findIndex(l=>/^Check batch members/.test(l));console.log(txt.slice(i,i+50).join(' | '));
 const add=ad.getByRole('button',{name:/^Add \d+ to selection/});let addTxt='none';if(await add.isEnabled().catch(()=>false)){addTxt=await add.innerText();await add.click();await p.waitForTimeout(1200);}
 console.log('add:',addTxt);
 const btn=ad.getByRole('button',{name:/^Assign (up to )?\d+ agent/});const bt=await btn.innerText().catch(()=>'none');console.log('submit:',bt);
 if(await btn.isEnabled().catch(()=>false)){await btn.click();await p.waitForTimeout(3000);await u.shot('R4.7-3-assigned');}
 const det=p.getByRole('dialog',{name:/QA-P4 R4 By batch/});const rows=(await det.innerText().catch(()=>'')).split('\n').filter(l=>/QA Bulk|QA P2|bhaumik/.test(l));console.log('assignees:',rows.join(' | '));
 fs.writeFileSync('ui-r47.json',JSON.stringify({preview:txt.slice(i,i+40),add:addTxt,submit:bt,rows}));
 await u.browser.close();
})();
