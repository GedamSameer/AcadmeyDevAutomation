const { test } = require('@playwright/test');
const fs=require('fs');
const AUTH=require('path').join(__dirname,'..','..','test-data','.auth','refadmin2.json');
test('chunks',async({browser})=>{
  const ctx=await browser.newContext(fs.existsSync(AUTH)?{storageState:AUTH}:{});
  const page=await ctx.newPage();const texts=[];
  page.on('response',async r=>{if(/\.js(\?|$)/.test(r.url())){try{texts.push(await r.text())}catch{}}});
  await page.goto('https://traya-academy.dev.hav-g.in/admin/refreshers');await page.waitForTimeout(8000);
  console.log(page.url(),texts.length);
  const out=new Set();
  for(const t of texts)for(const m of t.matchAll(/.{0,80}(?:trainings|cohorts|\/mine|\/activity|export|history)[`"'\/].{0,140}/g)) if(/api|JW|\$\{/.test(m[0])) out.add(m[0].replace(/\s+/g,' '));
  fs.writeFileSync('tests/refresher/part4/routes.txt',[...out].join('\n'));console.log(out.size);
});
