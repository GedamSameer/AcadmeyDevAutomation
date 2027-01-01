const {open,B}=require('./ui');const fs=require('fs');
const D='C:/Users/SAMEER/AppData/Local/Temp/claude/s/233981377464/scratchpad/up/';
const files=process.argv.slice(2);
(async()=>{
 const u=await open('refreshertrainer2@traya.health');const p=u.page;
 const reqs=[];p.on('requestfailed',r=>reqs.push('FAILED '+r.method()+' '+r.url().slice(0,90)+' '+(r.failure()?.errorText||'')));
 p.on('response',r=>{if(/upload|multipart|s3|amazonaws/.test(r.url()))reqs.push(r.status()+' '+r.request().method()+' '+r.url().slice(0,90));});
 const cons=[];p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,160));});
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);await p.keyboard.press('Escape');
 await p.locator('tr,div[role=row],a,button').filter({hasText:'QA-P4 RT upload check'}).last().click({force:true});await p.waitForTimeout(2000);
 await p.getByRole('button',{name:'Edit'}).click();await p.waitForTimeout(1500);
 const dlg=p.locator('[role=dialog]').last();
 for(const f of files){
  reqs.length=0;cons.length=0;
  const before=await dlg.innerText();
  await p.locator('input[type=file]').setInputFiles(D+f);
  let prog=[];for(let i=0;i<8;i++){await p.waitForTimeout(1500);const t=await dlg.innerText();const m=t.match(/\d+\s?%|Uploading[^\n]*|uploading[^\n]*/);if(m)prog.push(m[0]);}
  const after=await dlg.innerText();
  const mats=after.split('Materials')[1]?.split('Upload video')[0]?.replace(/\n+/g,' | ');
  const alerts=(await p.locator('[role=alert],[role=status],.toast,[data-sonner-toast]').allInnerTexts()).join(' / ');
  console.log('==',f,'\n progress:',[...new Set(prog)].join(', ')||'none seen','\n materials:',mats,'\n alerts:',alerts||'-','\n net:',reqs.slice(0,6).join(' || ')||'-','\n console:',cons.slice(0,2).join(' | ')||'-');
  await u.shot('up3-'+f.replace(/\W/g,'_'));
 }
 await u.browser.close();
})();
