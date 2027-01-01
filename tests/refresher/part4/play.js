const {login}=require('./lib');const fx=require('./fx.json');const fs=require('fs');const {execFileSync}=require('child_process');
const B='https://traya-academy.dev.hav-g.in';
(async()=>{
 const T1=await login('refreshertrainer1@traya.health'),Q2=await login('refresherqa2@traya.health');const tid=fx.rc;
 const types=[['qa-play.pdf','application/pdf','pdf',20480],['qa-play.mp4','video/mp4','video',1048576],['qa-play.mov','video/quicktime','video',1048576],['qa-play.pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation','deck',1048576]];
 const mats=[];
 for(const [n,ct,kind,sz] of types){const u=await T1.call('POST',`/api/refreshers/trainings/${tid}/upload-url`,{fileName:n,contentType:ct,sizeBytes:sz});
  const put=await fetch(u.json.uploadUrl,{method:'PUT',headers:u.json.requiredHeaders,body:Buffer.alloc(sz)});console.log(n,'upload',u.status,'PUT',put.status);
  mats.push({kind,title:n,s3Key:u.json.key,fileName:n,contentType:ct,sizeBytes:sz});}
 const d=(await T1.call('GET','/api/refreshers/trainings/'+tid)).json.training;
 const save=await T1.call('PUT','/api/refreshers/trainings/'+tid,{materials:[...d.materials.map(m=>m.kind==='link'?{kind:'link',title:m.title,url:m.url,id:m.id}:{kind:m.kind,title:m.title,s3Key:m.s3Key,fileName:m.fileName,contentType:m.contentType,sizeBytes:m.sizeBytes,id:m.id}),...mats],requireReack:false});
 console.log('save',save.status,save.text.slice(0,200));
 const mine=await Q2.call('GET','/api/refreshers/mine');const r=mine.json.refreshers.find(x=>x.training.id===tid);
 const ms=r.training.materials;console.log(ms.map(m=>[m.kind,m.title,m.available,(m.viewUrl||'').slice(0,60)].join(' ')).join('\n'));
 fs.writeFileSync('play-mats.json',JSON.stringify(ms.map(m=>({kind:m.kind,title:m.title,contentType:m.contentType,viewUrl:m.viewUrl}))));
})();
