const {login}=require('./lib');
(async()=>{const T2=await login('refreshertrainer2@traya.health');const tid='33a7de83-4b65-4d2d-bbea-490049e8b483';
 const u=await T2.call('POST',`/api/refreshers/trainings/${tid}/upload-url`,{fileName:'qa.pdf',contentType:'application/pdf',sizeBytes:20480});
 const put=await fetch(u.json.uploadUrl,{method:'PUT',headers:u.json.requiredHeaders,body:Buffer.alloc(20480)});console.log('put',put.status);
 const d=(await T2.call('GET','/api/refreshers/trainings/'+tid)).json.training;
 for(const kind of ['file','document','pdf','video','upload']){
  const r=await T2.call('PUT','/api/refreshers/trainings/'+tid,{materials:[...d.materials.map(m=>({kind:m.kind,title:m.title,url:m.url})),{kind,title:'QA pdf',s3Key:u.json.key,fileName:'qa.pdf',contentType:'application/pdf',sizeBytes:20480}]});
  console.log(kind,r.status,r.text.slice(0,200));if(r.status===200)break;}
})();
