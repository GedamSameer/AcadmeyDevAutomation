// Part 2 UI evidence. STEP picks the scenario, ROLE the saved login (reftrn1 | refadmin1(admin view) | refonb).
//   STEP=dialog BATCH="Probeg 9311" ROLE=reftrn1 npx playwright test tests/refresher/part2/ui.spec.js --project=chromium
const fs=require('fs'),path=require('path');const {test,expect}=require('@playwright/test');
const E=process.env;const ROLE=E.ROLE||'reftrn1';const STEP=E.STEP||'dialog';
const AUTH=path.join(__dirname,'..','..','test-data','.auth',ROLE+'.json');
const OUT=path.join(__dirname,'..','..','test-data','refresher','p2');
const BASE='https://traya-academy.dev.hav-g.in';
test(`ui ${STEP}`,async({browser})=>{test.setTimeout(240000);fs.mkdirSync(OUT,{recursive:true});
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1000}});const page=await ctx.newPage();
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET')return;let b=null;try{b=await r.json()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,500),res:JSON.stringify(b).slice(0,600)});});
 let n=0;const tag=E.TAG||STEP;
 const snap=async(label)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${label}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 const save=()=>fs.writeFileSync(path.join(OUT,`${tag}_net.json`),JSON.stringify(net,null,1));
 await page.goto(BASE+'/admin/batches');await page.waitForTimeout(2500);
 const search=page.getByPlaceholder(/Search cohorts/i).first();
 const dismiss=async()=>{const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false)){await d.click();await page.waitForTimeout(800);}};
 const open=async(name)=>{await dismiss();page.setDefaultTimeout(20000);await search.fill(name);await page.waitForTimeout(2500);await page.screenshot({path:path.join(OUT,'search_'+STEP+'.png')});await page.getByRole('button',{name:new RegExp(name.replace(/\s+/g,'\\s+')+'\\s')}).first().click();await page.waitForTimeout(2500);};
 if(STEP==='dialog'){await open(E.BATCH);await snap('batch');
   await page.getByRole('button',{name:'+ Add Trainee'}).click();await page.waitForTimeout(1500);await snap('addtrainee');
   for(const t of await page.getByRole('tab').allInnerTexts())console.log('TAB',t);}
 if(STEP==='existing'){await open(E.BATCH);await page.getByRole('button',{name:'+ Add Trainee'}).click();await page.waitForTimeout(1200);
   await page.getByRole('tab',{name:'Add existing'}).click();await page.waitForTimeout(800);await snap('tab');
   const box=page.getByRole('dialog').getByRole('textbox').first();
   for(const q of (E.QUERIES||'').split('|')){await box.fill(q);await page.waitForTimeout(3500);await snap('search-'+q.replace(/\W+/g,'_'));}
 }
 if(STEP==='select'){await open(E.BATCH);await page.getByRole('button',{name:'+ Add Trainee'}).click();await page.waitForTimeout(1200);
   await page.getByRole('tab',{name:'Add existing'}).click();await page.waitForTimeout(800);
   const box=page.getByRole('dialog').getByRole('textbox').first();await box.fill(E.QUERY);await page.waitForTimeout(3500);await snap('results');
   const btn=page.getByRole('dialog').getByRole('button',{name:/Select|Re-enter|Add to refresher/}).first();console.log('BUTTONS',(await page.getByRole('dialog').getByRole('button').allInnerTexts()).join(' / '));
   await btn.click();await page.waitForTimeout(2500);await snap('after-click');
   const act=page.getByRole('dialog').getByRole('button',{name:/Transfer|Add to refresher|Onboard|Enroll|Re-enter into/}).first();if(await act.isVisible().catch(()=>false)){console.log('ACT',await act.innerText());await act.click();await page.waitForTimeout(2500);}
   const c=page.getByRole('button',{name:/Continue|Transfer|Transfer & Enroll|Re-enter anyway|Add anyway/}).first();if(await c.isVisible().catch(()=>false)){await snap('confirm');if(E.CONFIRM==='yes'){await c.click();await page.waitForTimeout(4000);await snap('done');}}
 }
 if(STEP==='form'){await open(E.BATCH);await page.getByRole('button',{name:'+ Add Trainee'}).click();await page.waitForTimeout(1200);
   const {AddTraineeDialog}=require('../../pages/AddTraineeDialog');const dlg=new AddTraineeDialog(page,E.FULLBATCH);
   await dlg.fill({fullName:E.NAME,phone:E.PHONE,employeeId:E.EMP||'QARFX999',gender:'Male',versantScore:'6',versantTin:'123456',dob:new Date(1995,8,15),languages:['Hindi']}).catch(e=>console.log('fill err',e.message.slice(0,200)));
   await snap('filled');const bt=dlg.submitButton;console.log('submit enabled',await bt.isEnabled());await bt.click({timeout:8000}).catch(e=>console.log('click fail',e.message.slice(0,100)));await page.waitForTimeout(1500);await page.getByRole('button',{name:'Onboard',exact:true}).click().catch(()=>{});await page.waitForTimeout(9000);await snap('result');
 }
  if(STEP==='wizard'){await open(E.BATCH);await snap('batch');
   const sb=page.getByRole('button',{name:/^\s*Start batch\s*$/i}).first();console.log('START visible',await sb.isVisible().catch(()=>false));
   await sb.click({timeout:8000}).catch(e=>console.log('no start',e.message.slice(0,80)));await page.waitForTimeout(2000);await snap('wizard');
   const inp=page.getByPlaceholder(/search/i).last();await inp.fill(E.QUERY).catch(e=>console.log('no search box'));await page.waitForTimeout(3500);await snap('search');
   const add=page.getByRole('button',{name:/Add to refresher batch|Re-enter into this batch/}).first();console.log('ADDBTN',await add.isVisible().catch(()=>false));
   if(E.CONFIRM==='yes'){await add.click().catch(()=>{});await page.waitForTimeout(3000);await snap('added');const t=page.getByRole('button',{name:/Transfer & Enroll/});if(await t.isVisible().catch(()=>false)){await t.click();await page.waitForTimeout(3000);}await snap('after');}
 }
 save();
});
