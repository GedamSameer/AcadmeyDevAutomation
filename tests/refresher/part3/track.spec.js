const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const AUTH=path.join(__dirname,'..','..','test-data','.auth',(E.ROLE||'refadmin2')+'.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('track',async({browser})=>{test.setTimeout(180000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1200}});const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET'||/sentry|validate/.test(u))return;let b='';try{b=await r.text()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,400),res:b.slice(0,500)});});
 page.on('dialog',async d=>{console.log('NATIVE DIALOG',JSON.stringify(d.message()).slice(0,700));if(E.CONFIRM==='yes')await d.accept();else await d.dismiss();});
 const tag=E.TAG||'tr';let n=0;const snap=async(l)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${l}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 await page.goto(BASE+'/admin/batches');await page.waitForTimeout(3000);
 await page.getByText(new RegExp(E.BATCH)).first().click();await page.waitForTimeout(2500);
 await page.getByRole('tab',{name:/Settings/}).click().catch(()=>console.log('no Settings tab'));await page.waitForTimeout(1200);
 const h=await page.getByRole('heading',{name:/Change Track/}).isVisible().catch(()=>false);console.log('Change Track heading visible',h);
 if(h){const sel=page.locator('select').filter({hasText:/QA - Refresher Probeg|Offline/}).first();const cur=await sel.inputValue();const opts=await sel.locator('option').allInnerTexts();console.log('CURRENT',cur,'OPTIONS',JSON.stringify(opts));await snap('settings');
  if(E.TARGET){const idx=opts.findIndex(o=>o.trim()===E.TARGET);console.log('target idx',idx);await sel.selectOption({index:idx});await page.waitForTimeout(2000);await snap('after-select');console.log('DLG',JSON.stringify(await page.getByRole('dialog').allInnerTexts().catch(()=>[])).slice(0,800));
   if(E.CONFIRM==='yes'){const c=page.getByRole('dialog').getByRole('button',{name:/Confirm|Change|Switch|Yes/}).last();if(await c.isVisible().catch(()=>false)){await c.click();await page.waitForTimeout(4000);await snap('done');}}}}
 fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));
});
