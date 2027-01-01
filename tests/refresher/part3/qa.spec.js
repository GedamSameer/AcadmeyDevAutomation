// Part 3: Assign QA UI. env BATCHNO=9401 KIND=Buddy|Cert  STEPQ=open|assign ; saves yml/png/net
const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const E=process.env;const AUTH=path.join(__dirname,'..','..','test-data','.auth',(E.ROLE||'refadmin2')+'.json');
const OUT=path.join(__dirname,'..','..','test-data','refresher','p3');const BASE='https://traya-academy.dev.hav-g.in';
test('qa assign',async({browser})=>{test.setTimeout(240000);
 const ctx=await browser.newContext({storageState:AUTH,viewport:{width:1500,height:1100}});const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const net=[];page.on('response',async r=>{const u=r.url();if(!/\/api\//.test(u)||r.request().method()==='GET')return;let b=null;try{b=await r.json()}catch{}net.push({m:r.request().method(),u:u.replace(BASE,''),s:r.status(),req:(r.request().postData()||'').slice(0,1500),res:JSON.stringify(b).slice(0,900)});});
 const tag=E.TAG||'qa';let n=0;const snap=async(l)=>{n++;const f=path.join(OUT,`${tag}_${String(n).padStart(2,'0')}_${l}`);await page.waitForTimeout(700);fs.writeFileSync(f+'.yml',await page.locator('body').ariaSnapshot());await page.screenshot({path:f+'.png'});};
 await page.goto(BASE+'/admin/qa');await page.waitForTimeout(2500);const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false))await d.click();
 await page.getByRole('tab',{name:'Assign QA'}).click();await page.waitForTimeout(2000);
 const btn=page.getByRole('button',{name:new RegExp((E.EDIT?'Edit QA assignment for ':'Assign QA for ')+'.*'+(E.KIND||'')+'.* in .*'+E.BATCHNO,'i')}).first();
 console.log('BTN count',await page.getByRole('button',{name:new RegExp('Assign QA for .* in .*'+E.BATCHNO)}).count());
 await btn.click();await page.waitForTimeout(2500);await snap('dialog');
 const dlg=page;
 if(E.CALLS){ // set calls per QA via +/-
   const cur=async()=>parseInt((await dlg.getByText('Calls per QA:').locator('..').innerText()).match(/Calls per QA:\s*\n?\s*-?\s*(\d+)/)?.[1]||(await dlg.getByText('Calls per QA:').locator('..').innerText()).match(/(\d+)/)[1]);
   for(let i=0;i<12;i++){const c=await cur();if(c===+E.CALLS)break;await dlg.getByRole('button',{name:c<+E.CALLS?'Increase calls per QA':'Decrease calls per QA'}).click();await page.waitForTimeout(250);}
   await snap('calls');}
 if(E.PRESET){await dlg.getByRole('button',{name:E.PRESET}).click();await page.waitForTimeout(600);await snap('preset');}
 if(E.START){await dlg.getByRole('textbox',{name:'e.g. 10:00 AM'}).fill(E.START);await page.waitForTimeout(600);await snap('start');}
 if(E.AUTO){await dlg.getByRole('button',{name:/Auto-select \d+ QAs/}).click();await page.waitForTimeout(1500);await snap('auto');}
 if(E.OPEN_DD){await dlg.getByRole('button',{name:/Select QA Evaluators from dropdown/}).click();await page.waitForTimeout(1200);await snap('dropdown');
   if(E.QS){for(const q of E.QS.split('|')){const sb=dlg.getByPlaceholder(/Search/i).first();if(await sb.isVisible().catch(()=>false)){await sb.fill(q);await page.waitForTimeout(800);}await snap('q_'+q.replace(/\W+/g,'_'));const o=dlg.getByText(q,{exact:false}).first();await o.click().catch(e=>console.log('pick fail',q));await page.waitForTimeout(500);}await snap('picked');}}
 if(E.CONFIRM==='yes'){const c=dlg.getByRole('button',{name:/Confirm & Schedule/});console.log('CONFIRM',await c.innerText(),await c.isEnabled());await c.click();await page.waitForTimeout(5000);await snap('confirmed');}
 fs.writeFileSync(path.join(OUT,tag+'_net.json'),JSON.stringify(net,null,1));
});
