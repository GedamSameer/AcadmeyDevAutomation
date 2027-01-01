// S5.5-S5.6: Refreshers → Assign agents → By batch → PIP batch; reason Low QA score; note > 280 chars.
const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const AUTH=path.join(__dirname,'..','..','test-data','.auth','refadmin2.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('s5.5',async({browser})=>{test.setTimeout(240000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1100}});const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||/sentry/.test(u))return;if(r.request().method()==='GET'&&r.status()<400)return;let b='';try{b=await r.text()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,700),res:b.slice(0,500)});});
 const tag=E.TAG||'s55';let n=0;const snap=async(l)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${l}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 await page.goto(BASE+'/admin/refreshers');await page.waitForTimeout(3000);const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false))await d.click();
 await page.getByRole('button',{name:new RegExp(E.TRAINING)}).first().click();await page.waitForTimeout(2000);
 await page.getByRole('button',{name:/Assign agents/}).first().click();await page.waitForTimeout(1500);
 await page.getByRole('tab',{name:'By batch'}).click();await page.waitForTimeout(800);
 const cb=page.getByRole('combobox',{name:'Batch'});const tagn=await cb.evaluate(e=>e.tagName);console.log('combobox tag',tagn);
 if(tagn==='SELECT'){const opts=await cb.locator('option').allInnerTexts();const o=opts.find(x=>x.includes(E.BATCHNO));console.log('option',o);await cb.selectOption({label:o});}
 else{await cb.click();await page.waitForTimeout(600);await page.getByRole('option',{name:new RegExp(E.BATCHNO)}).first().click();}
 await page.waitForTimeout(800);await page.getByRole('button',{name:'Check batch members'}).click();await page.waitForTimeout(3500);await snap('preview');
 await page.getByRole('button',{name:'Low QA score'}).click();
 const note=page.getByRole('textbox',{name:'Reason note'});await note.fill('x'.repeat(E.NOTELEN?+E.NOTELEN:300));const val=(await note.inputValue()).length;console.log('note length kept',val,'maxlength attr',await note.getAttribute('maxlength'));await page.waitForTimeout(500);await snap('longnote');
 const ab=page.getByRole('button',{name:/^Assign \d+ agents?/});console.log('ASSIGN BTN',await ab.innerText().catch(()=>'none'),'enabled',await ab.isEnabled().catch(()=>'?'));
 if(E.ASSIGN==='yes'){await note.fill('Low QA score follow-up');await ab.click();await page.waitForTimeout(4000);await snap('assigned');}
 fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));
});
