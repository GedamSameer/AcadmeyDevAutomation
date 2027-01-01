const fs=require('fs'),path=require('path');const {test}=require('@playwright/test');
const AUTH=path.join(__dirname,'..','..','test-data','.auth','refonb.json');
const OUT='C:/Users/SAMEER/AppData/Local/Temp/claude/s/619001752292/scratchpad/chunks2/';
test('grab js',async({browser})=>{test.setTimeout(150000);fs.mkdirSync(OUT,{recursive:true});
 const ctx=await browser.newContext({storageState:AUTH});const page=await ctx.newPage();
 page.on('response',async r=>{const u=r.url();if(/_next\/static\/chunks\/.*\.js/.test(u)){try{fs.writeFileSync(OUT+u.split('/').pop().replace(/[^\w.\-]/g,'_'),await r.text());}catch{}}});
 await page.goto('https://traya-academy.dev.hav-g.in/onboarding');await page.waitForTimeout(5000);
 await page.goto('https://traya-academy.dev.hav-g.in/admin/batches');await page.waitForTimeout(4000);
});
