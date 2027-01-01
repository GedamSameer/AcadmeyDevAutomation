const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const AUTH=path.join(__dirname,'..','..','test-data','.auth','refadmin2.json');const OUT=process.env.OUTDIR;
test('grab js',async({browser})=>{test.setTimeout(150000);fs.mkdirSync(OUT,{recursive:true});
 const ctx=await browser.newContext({storageState:AUTH});const page=await ctx.newPage();
 page.on('response',async r=>{const u=r.url();if(/_next\/static\/chunks\/.*\.js/.test(u)){try{fs.writeFileSync(path.join(OUT,u.split('/').pop().split('?')[0].replace(/[^\w.\-]/g,'_')),await r.text());}catch{}}});
 for(const p of ['/admin/batches','/admin/qa','/admin/pool']){await page.goto('https://traya-academy.dev.hav-g.in'+p);await page.waitForTimeout(5000);const d=page.getByRole('button',{name:'Decide later'});if(await d.isVisible().catch(()=>false))await d.click();}
 await page.getByRole('tab',{name:'Assign QA'}).click().catch(()=>{});
});
