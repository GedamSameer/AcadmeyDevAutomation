const {open,B}=require('./ui');
(async()=>{
 const u=await open('refreshertrainer2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);await p.keyboard.press('Escape');
 await p.locator('tr,div[role=row],a,button').filter({hasText:'QA-P4 RT upload check'}).last().click({force:true});await p.waitForTimeout(2000);
 await p.getByRole('button',{name:'Edit'}).click();await p.waitForTimeout(2000);
 console.log('file inputs',await p.locator('input[type=file]').count());
 for(const i of await p.locator('input[type=file]').all())console.log('accept',await i.getAttribute('accept'));
 for(const b of await p.getByRole('button').all())console.log('btn',(await b.innerText()).replace(/\n/g,' ').slice(0,50));
 await u.shot('up2');await u.browser.close();
})();
