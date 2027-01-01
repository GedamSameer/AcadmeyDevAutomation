const {open,B}=require('./ui');
(async()=>{
 const u=await open('refreshertrainer2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await u.shot('up0');
 const row=p.locator('tr,div[role=row],a,button').filter({hasText:'QA-P4 RT upload check'}).last();
 console.log('rows',await row.count());await row.click({force:true}).catch(e=>console.log('click',e.message.slice(0,100)));await p.waitForTimeout(2500);
 console.log(p.url());console.log((await u.text()).slice(0,1200));
 console.log('file inputs',await p.locator('input[type=file]').count());
 for(const b of await p.getByRole('button').all())console.log('btn',(await b.innerText()).replace(/\n/g,' ').slice(0,50));
 await u.shot('up1');await u.browser.close();
})();
