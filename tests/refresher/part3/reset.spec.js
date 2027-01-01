const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const AUTH=path.join(__dirname,'..','..','test-data','.auth',(E.ROLE||'refadmin2')+'.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('reset',async({browser})=>{test.setTimeout(180000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1100}});const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET'||/sentry/.test(u))return;let b='';try{b=await r.text()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,400),res:b.slice(0,500)});});
 page.on('dialog',async d=>{console.log('NATIVE DIALOG',JSON.stringify(d.message()).slice(0,600));if(E.CONFIRM==='yes')await d.accept();else await d.dismiss();});
 const tag=E.TAG||'rs';let n=0;const snap=async(l)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${l}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 await page.goto(BASE+'/admin/batches');await page.waitForTimeout(3000);
 await page.getByText(new RegExp(E.BATCH)).first().click();await page.waitForTimeout(2500);
 await page.getByRole('tab',{name:/Settings/}).click().catch(()=>console.log('no Settings tab'));await page.waitForTimeout(1200);
 const cb=page.getByRole('combobox').filter({hasText:/Reset cohort to/}).first();console.log('reset option visible',await cb.isVisible().catch(()=>false));
 if(await cb.isVisible().catch(()=>false)){await snap('settings');const sel=page.locator('select').filter({hasText:/Reset cohort to/}).first();const o=await sel.locator('option').allInnerTexts();console.log('RESET OPTIONS',JSON.stringify(o.slice(0,5)),o.length);
  if(E.DO==='yes'){await sel.selectOption({index:+(E.IDX||1)});await page.waitForTimeout(2000);await snap('after');console.log('DLG',JSON.stringify(await page.getByRole('dialog').allInnerTexts().catch(()=>[])).slice(0,600));
   if(E.CONFIRM==='yes'){const c=page.getByRole('dialog').getByRole('button',{name:/Reset|Confirm|Yes/}).last();if(await c.isVisible().catch(()=>false)){await c.click();await page.waitForTimeout(3500);await snap('done');}}}}
 const dl=page.getByRole('button',{name:'Delete Batch'});console.log('delete button visible',await dl.isVisible().catch(()=>false));
 fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));
});
