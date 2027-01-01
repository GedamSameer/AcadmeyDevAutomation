// S8.x: TraineeDetail → Actions → "Change batch / cohort…"
const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const AUTH=path.join(__dirname,'..','..','test-data','.auth',(E.ROLE||'refadmin2')+'.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('s8.2',async({browser})=>{test.setTimeout(240000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1100}});const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET'||/sentry/.test(u))return;let b='';try{b=await r.text()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,500),res:b.slice(0,500)});});
 const tag=E.TAG||'s82';let n=0;const snap=async(l)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${l}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 await page.goto(BASE+'/trainee/'+E.TID);await page.waitForTimeout(3500);const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false))await d.click();
 await page.getByRole('button',{name:/Actions/}).first().click().catch(()=>{});await page.waitForTimeout(1000);
 const cb=page.getByRole('combobox').filter({hasText:/Change batch/}).first();console.log('combobox present',await cb.isVisible().catch(()=>false));
 if(!(await cb.isVisible().catch(()=>false))){await snap('no-option');fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));return;}
 await cb.click();await page.waitForTimeout(1000);await snap('options');
 const opts=await page.getByRole('option').allInnerTexts().catch(()=>[]);console.log('OPTIONS',opts.length,JSON.stringify(opts.slice(0,60)));
 if(E.TARGET){const o=page.getByRole('option',{name:new RegExp(E.TARGET)}).first();console.log('target visible',await o.isVisible().catch(()=>false));await o.click();await page.waitForTimeout(1500);await snap('picked');
   const dl=await page.getByRole('dialog').allInnerTexts().catch(()=>[]);console.log('DIALOG',JSON.stringify(dl).slice(0,700));
   if(E.CONFIRM==='yes'){for(let i=0;i<3;i++){const c=page.getByRole('dialog').getByRole('button',{name:/Move anyway|^Move$|Confirm|Continue|Switch/}).last();if(!(await c.isVisible().catch(()=>false)))break;console.log('DLG'+i,JSON.stringify(await page.getByRole('dialog').allInnerTexts().catch(()=>[])).slice(0,400));await c.click().catch(e=>console.log('confirm fail'));await page.waitForTimeout(3000);await snap('done'+i);}}}
 fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));
});
