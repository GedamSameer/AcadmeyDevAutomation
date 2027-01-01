// S1.8: same batch in 2 tabs; tab1 unlocks a day, tab2 (stale) changes a setting.
const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const AUTH=path.join(__dirname,'..','..','test-data','.auth','refadmin2.json');const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('s1.8',async({browser})=>{test.setTimeout(240000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1000}});
 const mk=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(20000);p.net=[];p.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET')return;let b=null;try{b=await r.text()}catch{}p.net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,600),res:(b||'').slice(0,500)});});
  await p.goto(BASE+'/admin/batches');await p.waitForTimeout(2500);const d=p.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false)){await d.click();await p.waitForTimeout(600);}
  await p.getByPlaceholder(/Search cohorts/i).first().fill('Probeg 9401');await p.waitForTimeout(2500);await p.getByRole('button',{name:/Probeg\s+9401\s/}).first().click();await p.waitForTimeout(2500);return p;};
 const p1=await mk(),p2=await mk();
 const shot=async(p,l)=>{await p.waitForTimeout(800);await p.screenshot({path:path.join(OUT,'s18_'+l+'.png')});fs.writeFileSync(path.join(OUT,'s18_'+l+'.yml'),await p.locator('body').ariaSnapshot());};
 await p2.getByRole('tab',{name:'Settings'}).click();await p2.waitForTimeout(1500);await shot(p2,'tab2-before');
 await p1.getByRole('tab',{name:'Schedule'}).click();await p1.waitForTimeout(1200);await p1.getByRole('button',{name:'Unlock day'}).click();await p1.waitForTimeout(2500);await shot(p1,'tab1-unlocked');
 // tab 2 (stale): change the batch type
 await p2.getByRole('combobox',{name:'Batch type'}).click();await p2.waitForTimeout(800);await shot(p2,'tab2-dropdown');await p2.getByRole('option',{name:/Mixed/}).first().click().catch(e=>console.log('opt err',e.message.slice(0,100)));await p2.waitForTimeout(3500);
 const toast=await p2.locator('[data-sonner-toast],[role=status],[role=alert]').allInnerTexts().catch(()=>[]);console.log('TOAST tab2',JSON.stringify(toast));
 await shot(p2,'tab2-after');
 fs.writeFileSync(path.join(OUT,'s18_net.json'),JSON.stringify({tab1:p1.net,tab2:p2.net},null,1));
});
