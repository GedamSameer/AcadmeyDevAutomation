const { test } = require('@playwright/test');
const fs=require('fs');
const AUTH=require('path').join(__dirname,'..','..','test-data','.auth','refadmin2.json');
test('chunks2',async({browser})=>{
  const ctx=await browser.newContext({storageState:AUTH});
  const page=await ctx.newPage();const texts=[];
  page.on('response',async r=>{if(/\.js(\?|$)/.test(r.url())){try{texts.push(await r.text())}catch{}}});
  await page.goto('https://traya-academy.dev.hav-g.in/admin/refreshers');await page.waitForTimeout(8000);
  const out=new Set();
  for(const t of texts)for(const m of t.matchAll(/.{0,100}(?:\/publish|\/unpublish|\/archive|\/unarchive|\/restore|export\.csv|\/export|\.csv|notifications\/resend|\/mine).{0,160}/g)) out.add(m[0].replace(/\s+/g,' '));
  fs.writeFileSync('tests/refresher/part4/routes2.txt',[...out].join('\n'));console.log(out.size);
});
