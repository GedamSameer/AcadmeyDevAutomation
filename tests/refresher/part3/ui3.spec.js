// Part 3 UI evidence. STEP: wizard | start | open ; ROLE saved login (refadmin2 default); BATCH "Probeg 9401"; CONFIRM=yes to really start.
//   STEP=start TAG=s15 BATCH="Probeg 9401" CONFIRM=yes npx playwright test tests/refresher/part3/ui3.spec.js --project=chromium
const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const ROLE=E.ROLE||'refadmin2';const STEP=E.STEP||'wizard';
const AUTH=path.join(__dirname,'..','..','test-data','.auth',ROLE+'.json');
const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');
const BASE='https://traya-academy.dev.hav-g.in';
test(`ui3 ${STEP}`,async({browser})=>{test.setTimeout(300000);fs.mkdirSync(OUT,{recursive:true});
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1000}});const page=await ctx.newPage();
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET')return;let b=null;try{b=await r.json()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,800),res:JSON.stringify(b).slice(0,900)});});
 let n=0;const tag=E.TAG||STEP;
 const snap=async(label)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${label}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 const save=()=>fs.writeFileSync(path.join(OUT,`${tag}_net.json`),JSON.stringify(net,null,1));
 await page.goto(BASE+'/admin/batches');await page.waitForTimeout(2500);
 const search=page.getByPlaceholder(/Search cohorts/i).first();
 const dismiss=async()=>{const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false)){await d.click();await page.waitForTimeout(800);}};
 const open=async(name)=>{await dismiss();page.setDefaultTimeout(20000);await search.fill(name);await page.waitForTimeout(2500);await page.getByRole('button',{name:new RegExp(name.replace(/\s+/g,'\\s+')+'\\s')}).first().click();await page.waitForTimeout(2500);};
 if(E.PG){await page.goto(BASE+E.PG);await page.waitForTimeout(3000);await dismiss();}
 if(E.BATCH){await open(E.BATCH);}await snap('batch');
 const sb=page.getByRole('button',{name:/^\s*Start batch\s*$/i}).first();const vis=await sb.isVisible().catch(()=>false);console.log('START visible',vis);
 if(STEP==='wizard'||STEP==='start'){
   if(vis){await sb.click();await page.waitForTimeout(2000);await snap('wizard');
     if(E.QUERY){const inp=page.getByPlaceholder(/Search CRM agent/i).first();await inp.fill(E.QUERY);await page.waitForTimeout(3500);await snap('search');
        const add=page.getByRole('button',{name:/Add to refresher batch|Re-enter into this batch/}).first();console.log('ADDBTN',await add.isVisible().catch(()=>false));
        if(E.ADD==='yes'){await add.click().catch(()=>{});await page.waitForTimeout(3000);await snap('added');const t=page.getByRole('button',{name:/Transfer & Enroll|Confirm/});if(await t.first().isVisible().catch(()=>false)){await t.first().click();await page.waitForTimeout(3000);await snap('after-confirm');}}}
     const pr=page.getByRole('button',{name:/Proceed to Launch/});console.log('PROCEED enabled',await pr.isEnabled().catch(()=>'n/a'));
     if(STEP==='start'){await pr.click().catch(e=>console.log('proceed fail',e.message.slice(0,80)));await page.waitForTimeout(1500);await snap('step2');
       const cf=page.getByRole('button',{name:/Confirm & Start Batch/});console.log('CONFIRM text',await cf.innerText().catch(()=>'none'),'enabled',await cf.isEnabled().catch(()=>'n/a'));
       const msgs=await page.locator('body').innerText();const m=msgs.match(/Please upload[^\n]*/);console.log('EMPTY-MSG',m&&m[0]);
       if(E.CONFIRM==='yes'){await cf.click();for(let i=0;i<6;i++){await page.waitForTimeout(700);const t=await page.locator('[data-sonner-toast],[role=status],[role=alert]').allInnerTexts().catch(()=>[]);if(t.length){console.log('TOAST',JSON.stringify(t));break;}}await snap('toast');await page.waitForTimeout(3000);await snap('after-start');
         console.log('START still visible',await sb.isVisible().catch(()=>false));}}
   }}
 if(STEP==='addmany'){await sb.click();await page.waitForTimeout(2000);
   if(E.RESTART==='off'){const cb=page.getByRole('checkbox',{name:/Restart from Day 1/});if(await cb.isChecked().catch(()=>false)){await cb.uncheck();}}
   for(const q of (E.QLIST||'').split('|').filter(Boolean)){const inp=page.getByPlaceholder(/Search CRM agent/i).first();await inp.fill(q);await page.waitForTimeout(3500);
     const add=page.getByRole('button',{name:/Add to refresher batch|Re-enter into this batch/}).first();if(!(await add.isVisible().catch(()=>false))){console.log('NO ADD BTN for',q);await snap('noadd_'+q.replace(/\W+/g,'_'));continue;}
     await add.click();await page.waitForTimeout(2500);
     const dlgs=await page.getByRole('dialog').allInnerTexts().catch(()=>[]);const conf=page.getByRole('button',{name:/Move anyway|Transfer & Enroll|Add anyway|Re-enter anyway|^Confirm$|^Continue$/}).first();
     let confirmed='';if(await conf.isVisible().catch(()=>false)){confirmed=(await page.getByRole('dialog').last().innerText().catch(()=>'')).slice(0,300);await snap('confirm_'+q.replace(/\W+/g,'_'));await conf.click();await page.waitForTimeout(3000);}
     const toasts=await page.locator('[data-sonner-toast],[role=status]').allInnerTexts().catch(()=>[]);console.log('ADDED',q,'| confirm:',JSON.stringify(confirmed),'| toast:',JSON.stringify(toasts));await snap('after_'+q.replace(/\W+/g,'_'));}
   await snap('final');}
 if(STEP==='click'){for(const c of (E.CLICKS||'').split('|').filter(Boolean)){const lastp=/^last:/.test(c);const cc=c.replace(/^last:/,'');const loc=page.getByRole(/^tab:/.test(cc)?'tab':'button',{name:new RegExp(cc.replace(/^tab:/,''),'i')});const el=lastp?loc.last():loc.first();await el.click({timeout:15000}).catch(e=>console.log('click fail',c,e.message.slice(0,80)));await page.waitForTimeout(1800);await snap(c.replace(/\W+/g,'_'));}}
 save();
});
