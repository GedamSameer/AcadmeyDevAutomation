const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const AUTH=path.join(__dirname,'..','..','test-data','.auth','refadmin2.json');
test('gets',async({browser})=>{test.setTimeout(120000);const ctx=await browser.newContext({storageState:AUTH});const page=await ctx.newPage();const out=[];
 page.on('response',async r=>{const u=r.url();if(/\/api\//.test(u)&&r.request().method()==='GET'){let t='';try{t=(await r.text()).slice(0,200)}catch{};out.push(r.status()+' '+u.replace('https://traya-academy.dev.hav-g.in','')+' '+t.length)}});
 await page.goto('https://traya-academy.dev.hav-g.in'+process.env.PG);await page.waitForTimeout(5000);fs.writeFileSync(process.env.OUTF,out.join('\n'));});
