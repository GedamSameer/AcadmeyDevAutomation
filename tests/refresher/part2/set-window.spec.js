// Sets the "Late entries allowed for (hours after batch start)" value of the QA - Refresher Probeg module through the CMS v2 UI.
//   WINDOW=0 npx playwright test tests/refresher/part2/set-window.spec.js --project=chromium
const fs=require('fs'),path=require('path');const {test,expect}=require('@playwright/test');
const AUTH=path.join(__dirname,'..','..','test-data','.auth','refadmin1.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p2');
test('set late window',async({browser})=>{test.setTimeout(150000);fs.mkdirSync(OUT,{recursive:true});
 const W=process.env.WINDOW||'48';
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1000}});const page=await ctx.newPage();
 const net=[];page.on('request',r=>{if(/\/api\//.test(r.url())&&r.method()!=='GET')net.push({m:r.method(),u:r.url(),b:(r.postData()||'').slice(0,400)});});
 page.on('response',async r=>{if(/\/api\//.test(r.url())&&r.request().method()!=='GET'){const x=net.find(n=>n.u===r.url()&&!n.s);if(x)x.s=r.status();}});
 await page.goto('https://traya-academy.dev.hav-g.in/admin/cms');await page.waitForTimeout(2500);
 await page.getByRole('button',{name:'Expand Online'}).click();await page.waitForTimeout(500);
 await page.getByRole('button',{name:'Open Probeg'}).click();await page.waitForTimeout(1200);
 await page.getByText('QA - Refresher Probeg').first().click();await page.waitForTimeout(1500);
 const f=page.getByRole('spinbutton',{name:/Late entries allowed/});
 const before=await f.inputValue();
 await page.screenshot({path:path.join(OUT,`window_before_${before}.png`)});
 await f.fill(W);await f.blur();await page.waitForTimeout(3000);
 await page.screenshot({path:path.join(OUT,`window_after_${W}.png`)});
 fs.writeFileSync(path.join(OUT,`window_${W}_net.json`),JSON.stringify({before,W,net},null,1));
 console.log('before',before,'after field',await f.inputValue(),JSON.stringify(net));
});
