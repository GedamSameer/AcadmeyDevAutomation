const {open,B}=require('./ui');const fs=require('fs');
(async()=>{
 const u=await open('refresheradmin2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
 await p.getByRole('button',{name:/^QA-P4 R4 Assign and email/}).first().click();await p.waitForTimeout(3500);
 const det=p.getByRole('dialog',{name:'QA-P4 R4 Assign and email',exact:true});
 await u.shot('R6.1-1-detail');
 console.log((await det.innerText()).replace(/\n+/g,' | ').slice(0,900));
 const rows=det.getByRole('row');console.log('rows',await rows.count());
 // find a row with unmarked state: click Absent on the last row
 const last=rows.last();console.log('last row:',(await last.innerText()).replace(/\n+/g,' | ').slice(0,200));
 await last.getByRole('button',{name:'Absent',exact:true}).click();await p.waitForTimeout(800);await u.shot('R6.2-1-marked-unsaved');
 // try to close without saving
 const closeBtn=det.getByRole('button',{name:/^Close/}).first();
 if(await closeBtn.count())await closeBtn.click();else await p.keyboard.press('Escape');
 await p.waitForTimeout(1500);await u.shot('R6.2-2-after-close');
 const t=await u.text();const warn=(t.match(/unsaved[^|]*|discard[^|]*|not saved[^|]*|leave without[^|]*/i)||['(no warning text found)'])[0];
 console.log('after close ->',warn,'| dialogs:',await p.getByRole('alertdialog').count(),await p.getByRole('dialog').count());
 console.log((await p.getByRole('alertdialog').allInnerTexts()).join(' // ').replace(/\n+/g,' | ').slice(0,300));
 fs.writeFileSync('ui-r62.json',JSON.stringify({warn,alert:(await p.getByRole('alertdialog').allInnerTexts()).join(' // ').replace(/\n+/g,' | ').slice(0,300)}));
 await u.browser.close();
})();
