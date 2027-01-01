const {chromium}=require('@playwright/test');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
 await p.goto('file:///C:/Users/SAMEER/Desktop/AcadmeyDevAutomation/artifacts/refresher-phase5-part4-rerun.html#curl');await p.waitForTimeout(1500);
 console.log(await p.locator('#counts').innerText(),'|',await p.locator('#pct').innerText(),'| curl blocks',await p.locator('#curls pre').count(),'| oos cells',await p.locator('.cell.OutofScope').count());
 await p.screenshot({path:'evidence/art-curl.png'});await b.close();})();
