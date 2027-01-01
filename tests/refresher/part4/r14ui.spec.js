const { test } = require('@playwright/test');
const B='https://traya-academy.dev.hav-g.in';
const OUT=require('path').join(__dirname,'evidence');
test('r14 admin role in mool',async({browser})=>{
 test.setTimeout(120000);
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();
 await page.goto(B);
 await page.getByRole('textbox',{name:'Email'}).fill('shubham@traya.health');
 await page.getByRole('textbox',{name:'Password'}).fill('Password');
 await page.getByRole('button',{name:'Send code'}).click();await page.waitForTimeout(3000);
 const v=page.getByRole('button',{name:/Verify/});if(await v.count()){await v.click();await page.waitForTimeout(3000);}
 const sk=page.getByRole('button',{name:/Skip for now/});if(await sk.count()){await sk.click();await page.waitForTimeout(2000);}
 await page.locator("//h3[normalize-space()='mool']").first().click();await page.waitForTimeout(4000);
 const r=await page.request.post(B+'/api/auth/active-role',{data:{role:'academy_admin'}});console.log('role',r.status());
 await page.goto(B+'/admin/refreshers');await page.waitForLoadState('networkidle').catch(()=>{});await page.waitForTimeout(2000);
 await page.screenshot({path:OUT+'/r14rt3_admin_role.png',fullPage:true});
 console.log(await page.locator('body').innerText());
});
