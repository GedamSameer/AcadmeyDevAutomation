const {chromium}=require('@playwright/test');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto('file:///C:/Users/SAMEER/Desktop/AcadmeyDevAutomation/artifacts/refresher-phase5-part4-rerun.html');await p.waitForTimeout(1500);
 console.log('errors',errs.join(' | ').slice(0,300),'cells',await p.locator('.cell').count(),'rows',await p.locator('#cases tr[id]').count());
 await p.screenshot({path:'art-top.png'});
 for(const h of ['bugs','shots','log','method']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(500);}
 console.log('imgs',await p.locator('#shotlist img').count(),'bugs',await p.locator('.bug').count(),'logrows',await p.locator('#log tr').count());
 await b.close();})();
