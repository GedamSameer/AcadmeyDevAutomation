const {open,B}=require('./ui');const fx=require('./fx.json');const fs=require('fs');
(async()=>{
 const u=await open('refreshertrainer2@traya.health');const p=u.page;
 await p.goto(B+'/admin/refreshers',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);
 const res=await p.evaluate(async(tid)=>{
  const out={};const types=[['qa-cors.pdf','application/pdf'],['qa-cors.mp4','video/mp4'],['qa-cors.mov','video/quicktime'],['qa-cors.pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation']];
  for(const [n,t] of types){
   try{const r=await fetch(`/api/refreshers/trainings/${tid}/upload-url`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({fileName:n,contentType:t,sizeBytes:600})});const j=await r.json();
    try{const put=await fetch(j.uploadUrl,{method:'PUT',headers:j.requiredHeaders,body:new Blob(['x'.repeat(600)],{type:t})});out[n]='PUT '+put.status;}catch(e){out[n]='PUT blocked in browser: '+e.message;}
    out[n+'_hdrs']=Object.keys(j.requiredHeaders||{}).join(',')||'(none)';
   }catch(e){out[n]='api '+e.message}}
  return out;},fx.r3);
 console.log(JSON.stringify(res,null,1));fs.writeFileSync('ui-r32.json',JSON.stringify(res));
 await u.browser.close();
})();
