const {chromium,devices}=require('@playwright/test');const path=require('path');
const {open,B,OUT}=require('./ui');
(async()=>{
 // ---- R5.1: logged out -> email link -> login -> lands on /refreshers
 const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:1440,height:900}});ctx.setDefaultNavigationTimeout(90000);ctx.setDefaultTimeout(45000);const p=await ctx.newPage();
 await p.goto(B+'/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);console.log('1 logged-out ->',p.url());await p.screenshot({path:path.join(OUT,'R5.1-1-logged-out-link.png')});
 await p.getByRole('textbox',{name:'Email'}).fill('refresherqa3@traya.health');await p.getByRole('textbox',{name:'Password'}).fill('password');
 for(let i=0;i<4;i++){await p.getByRole('button',{name:'Send code'}).click().catch(()=>{});await p.waitForTimeout(3000);const d=await p.getByRole('textbox',{name:/^Digit \d of verification code$/}).evaluateAll(els=>els.filter(e=>e.value.trim()).length).catch(()=>0);if(d===6)break;}
 await p.getByRole('button',{name:'Verify'}).click();await p.waitForTimeout(3000);
 const skip=p.getByRole('button',{name:'Skip for now'});if(await skip.count())await skip.click();await p.waitForTimeout(2500);
 const tile=p.getByRole('button',{name:'Traya'});if(await tile.count()){await tile.first().click();await p.waitForTimeout(5000);}
 console.log('2 after login ->',p.url());await p.waitForTimeout(3000);await p.screenshot({path:path.join(OUT,'R5.1-2-after-login.png'),fullPage:true});
 const t=(await p.locator('body').innerText()).replace(/\n+/g,' | ');console.log(t.slice(0,600));
 require('fs').writeFileSync('ui-r51.json',JSON.stringify({final:p.url(),text:t.slice(0,500),noAccess:/no access|don.t have access/i.test(t)}));
 await browser.close();
})();
